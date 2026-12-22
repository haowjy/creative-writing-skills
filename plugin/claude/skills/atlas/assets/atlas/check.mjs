#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, posix, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { checkDependencies } from "./check-dependencies.mjs";
import {
  checkFlows,
  checkJourneys,
  checkLevels,
  checkPageLinks,
  checkScreens,
  loadPages,
} from "./check-pages.mjs";
import { readImports, sourceFilesUnder, under } from "./imports.mjs";
import { globRegExp, linksOf, resolveHref, unitOf } from "./js/pages.js";
import { readTokens, tokenSource } from "./tokens.mjs";

const here = dirname(fileURLToPath(import.meta.url));
let configImportSeq = 0;

export async function runCheck(configFile) {
  configFile = resolve(configFile);
  const configUrl = pathToFileURL(configFile);
  configUrl.searchParams.set("v", String(++configImportSeq));
  const config = (await import(configUrl.href)).default;
  const repo = resolve(dirname(configFile), config.root ?? ".");
  const pagesDir = config.pagesDir;
  const dependenciesPage = config.nav?.dependencies ? config.dependencies.page : null;
  const journeysOn = Boolean(config.nav?.journeys);
  const problems = [];
  const fail = (where, message) => problems.push(`${where}: ${message}`);
  const read = (path) => readFileSync(join(repo, path), "utf8");
  const shown = (path) =>
    config.serveSource !== false ||
    path.startsWith(`${pagesDir}/`) ||
    (config.docs ?? []).some((glob) => globRegExp(glob).test(path));

  checkDocuments({ documents: config.documents ?? [], repo, shown, fail });
  const { pages, levels, flows, journeys } = loadPages({
    repo,
    read,
    pagesDir,
    dependenciesPage,
    journeysOn,
  });
  checkPageLinks({ repo, read, pagesDir, pages, fail });
  const boxes = await checkLevels({ repo, levels, dependenciesPage, fail });
  const levelNodes = levels.map((l) => ({
    id: l.file.slice(0, -3),
    nodes: l.page.mermaid?.nodes ?? [],
  }));
  const traced = await checkJourneys({
    repo,
    read,
    pagesDir,
    levels,
    journeys,
    flows,
    journeysOn,
    dependenciesPage,
    fail,
  });
  checkScreens({ repo, read, shown, manifest: config.screens, levels, journeys, levelNodes, fail });
  checkFlows({ read, pagesDir, flows, levelNodes, traced, fail });
  const { attached, written } = checkStateMachines({
    repo,
    read,
    stateMachines: config.stateMachines,
    levels,
    fail,
  });

  // Use Git rather than walking the disk: a branch switch can leave build output behind.
  const gitFiles = execFileSync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    { cwd: repo, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  )
    .split("\0")
    .filter(Boolean);
  checkSegmentGlobs(config, fail);
  /** Directories matching a segment glob that hold tracked files (a file directly in the pattern's depth is not one). */
  const directoriesMatching = (glob) => [
    ...new Set(
      gitFiles
        .filter((f) => f.split("/").length > glob.split("/").length)
        .map((f) => unitOf(f, glob))
        .filter(Boolean),
    ),
  ];
  const roots = [...new Set(boxes.flatMap((b) => b.paths))];
  checkCoverage({ config, repo, pagesDir, boxes, roots, directoriesMatching, fail });

  const workspaceDirs = (config.imports?.workspaces ?? [])
    .flatMap(directoriesMatching)
    .filter((d) => existsSync(join(repo, d, "package.json")));
  const importOptions = { workspaceDirs, aliases: config.imports?.aliases ?? [] };
  const imports =
    dependenciesPage || config.arrows?.imports ? readImports(repo, roots, importOptions) : [];
  const breakRows = dependenciesPage
    ? checkDependencies({
        repo,
        read,
        pagesDir,
        dependenciesPage,
        rules: config.dependencies.rules ?? [],
        gitFiles,
        directoriesMatching,
        imports,
        importOptions,
        fail,
      })
    : 0;
  if (config.arrows?.imports) checkImportArrows({ repo, boxes, levels, imports, fail });

  checkEngineCopy(repo, fail);
  checkTokens(config, repo, fail);

  const edgeCount = levels.reduce((n, l) => n + (l.page.mermaid?.edges.length ?? 0), 0);
  const summary = `atlas: ${levels.length} levels, ${boxes.length} boxes, ${edgeCount} arrows, ${flows.length} flows, ${breakRows} break rows, ${journeys.length} journeys, ${imports.length} imports read, ${attached} state machine pages on boxes, ${written} state machine pages, all in the index`;
  return { problems, summary };
}

function checkDocuments({ documents, repo, shown, fail }) {
  for (const [index, doc] of documents.entries()) {
    const where = `config documents[${index}]`;
    if (!doc || typeof doc !== "object" || typeof doc.title !== "string" || !doc.title.trim())
      fail(where, "needs a non-empty title.");
    if (
      !doc ||
      typeof doc.path !== "string" ||
      !doc.path ||
      doc.path.includes("\\") ||
      doc.path.split("/").some((part) => !part || part === "." || part === "..")
    )
      fail(where, "needs a repository-relative path.");
    else if (!existsSync(join(repo, doc.path))) fail(where, `path ${doc.path} doesn't exist.`);
    else if (!shown(doc.path)) fail(where, `path ${doc.path} isn't shown by the viewer.`);
  }
}

function checkStateMachines({ repo, read, stateMachines, levels, fail }) {
  if (!stateMachines) return { attached: 0, written: 0 };
  const index = stateMachines.index;
  const indexed = new Set();
  const attached = new Set();
  if (!existsSync(join(repo, index))) fail(index, "doesn't exist.");
  else {
    for (const match of read(index).matchAll(/\]\(([^)\s#]+\.md)(?:#[^)]*)?\)/g)) {
      if (!/^[a-z]+:/i.test(match[1])) indexed.add(posix.join(posix.dirname(index), match[1]));
    }
  }
  for (const { path, page } of levels)
    for (const s of page.sections)
      for (const it of s.items.filter((i) => i.key === "Machines"))
        for (const l of linksOf(it.value)) attached.add(resolveHref(path, l.href).path);
  for (const page of indexed) {
    if (!existsSync(join(repo, page))) fail(index, `links ${page}, which doesn't exist.`);
    else if (/state-machine[^/]*\.md$/.test(page) && !attached.has(page))
      fail(index, `${page} is on no box: add it to a box's Machines.`);
  }
  const written = execFileSync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", stateMachines.pages],
    { cwd: repo, encoding: "utf8" },
  )
    .split("\0")
    .filter(Boolean);
  for (const page of written) {
    if (page !== index && existsSync(join(repo, page)) && !indexed.has(page))
      fail(page, `isn't linked by ${index}: add it to the index.`);
  }
  return { attached: attached.size, written: written.length };
}

function checkSegmentGlobs(config, fail) {
  // Segment globs match one directory depth (`unitOf`); a `**` in one would match nothing and pass silently.
  const segmentGlobs = [
    ["services.glob", config.services ? [config.services.glob] : []],
    ["coverage", (config.coverage ?? []).map((c) => c.glob)],
    ["imports.workspaces", config.imports?.workspaces ?? []],
    [
      "dependencies.rules",
      (config.dependencies?.rules ?? [])
        .filter((r) => !r.files)
        .flatMap((r) => [r.cycle, r.from, r.to].filter(Boolean)),
    ],
  ];
  for (const [key, globs] of segmentGlobs)
    for (const glob of globs)
      if (glob.includes("**"))
        fail(
          `config ${key}`,
          `"${glob}" has a "**", which these globs don't support: use "*" for one path segment.`,
        );
}

function checkCoverage({ config, repo, pagesDir, boxes, roots, directoriesMatching, fail }) {
  // A service is a directory matching the services glob: the top page has a box whose Paths are inside it and whose Opens is
  // the page named after it (apps/www → www.md).
  if (config.services) {
    for (const directory of directoriesMatching(config.services.glob)) {
      const name = directory.split("/").at(-1);
      const page = `${pagesDir}/${name}.md`;
      if (
        !boxes.some(
          (b) =>
            b.page === config.services.page &&
            b.opens.includes(page) &&
            b.paths.some((p) => under(p, directory)),
        )
      )
        fail(
          config.services.page,
          `${directory} needs a box on ${config.services.page} whose Paths are inside it and whose "Opens" is ${name}.md, a page of its own boxes (the project's README.md says how to add a service).`,
        );
    }
  }
  for (const { glob, needs } of config.coverage ?? []) {
    for (const directory of directoriesMatching(glob)) {
      if (needs && !existsSync(join(repo, directory, needs))) continue;
      if (!roots.some((p) => under(p, directory)))
        fail(
          "map",
          `${directory} is in no box's Paths: add a box for it, or a path to the box that holds it.`,
        );
    }
  }
}

function checkImportArrows({ repo, boxes, levels, imports, fail }) {
  const CODE_KINDS = ["domain", "feature", "module", "package"];
  const hasSource = new Map(boxes.map((b) => [b, sourceFilesUnder(repo, b.paths).size > 0]));
  const importedBy = (from, to) =>
    imports.some(
      (i) =>
        from.paths.some((p) => under(i.from, p)) &&
        i.reached.some((r) => !r.typeOnly && to.paths.some((p) => under(r.to, p))),
    );
  for (const { file, page } of levels)
    for (const e of page.mermaid?.edges ?? []) {
      if (e.handedIn) continue;
      const from = boxes.find((b) => b.page === file && b.id === e.from);
      const to = boxes.find((b) => b.page === file && b.id === e.to);
      if (!from || !to || ![from, to].every((b) => CODE_KINDS.includes(b.kind))) continue;
      const arrow = `arrow ${e.from} ${e.both ? "<-->" : "-->"} ${e.to}`;
      const bare = [from, to].find((b) => !hasSource.get(b));
      if (bare)
        fail(
          `${file}:${e.line}`,
          `${arrow}: ${bare.id} has no source files under its Paths to check it against. Give it Paths, or draw the arrow dotted.`,
        );
      else if (!importedBy(from, to) && !(e.both && importedBy(to, from)))
        fail(
          `${file}:${e.line}`,
          `${arrow}: no file under ${from.paths.join(", ")} imports a value from ${to.paths.join(", ")}. Draw it dotted if ${e.to} is handed in or only its types are used, or remove it.`,
        );
    }
}

function checkEngineCopy(repo, fail) {
  // CI skips the comparison when the skill isn't installed. Fix the skill, not the copy.
  const skill = join(repo, ".mars/skills/atlas/assets/atlas");
  if (existsSync(skill) && resolve(skill) !== resolve(here)) {
    const files = (dir, at = "") =>
      readdirSync(join(dir, at), { withFileTypes: true }).flatMap((entry) => {
        const path = at ? `${at}/${entry.name}` : entry.name;
        if (path === "example" || path === "node_modules") return [];
        return entry.isDirectory() ? files(dir, path) : [path];
      });
    const ours = new Set(files(here));
    const theirs = files(skill);
    const differ = theirs.filter(
      (f) =>
        !ours.has(f) ||
        readFileSync(join(here, f), "utf8") !== readFileSync(join(skill, f), "utf8"),
    );
    differ.push(...[...ours].filter((f) => !theirs.includes(f)));
    if (differ.length)
      fail(
        relative(repo, here) || ".",
        `differs from the /atlas skill's engine (${differ.slice(0, 3).join(", ")}${differ.length > 3 ? ", …" : ""}). Copy it again: rm -rf ${relative(repo, here)} && cp -r .mars/skills/atlas/assets/atlas ${relative(repo, here)}`,
      );
  }
}

function checkTokens(config, repo, fail) {
  // Only the token files hold a color; the page sheet paints with --map-* roles, each of which the
  // config maps to a token, or mixes from such roles itself.
  const source = tokenSource(config, repo);
  const tokens = readTokens(source.root, source.tokens);
  for (const block of tokens.missing) fail("tokens", `${block}: no such block.`);
  const sheets = readdirSync(join(here, "styles"))
    .filter((file) => file.endsWith(".css"))
    .sort()
    .map((file) => ({
      name: `styles/${file}`,
      css: readFileSync(join(here, "styles", file), "utf8").replace(/\/\*[\s\S]*?\*\//g, ""),
    }));
  const own = new Set(
    sheets.flatMap(({ css }) => [...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1].slice(2))),
  );
  const mapped = source.tokens.roles ?? {};
  const used = new Set();
  for (const { name, css } of sheets) {
    const raw = css.match(/#[0-9a-fA-F]{3,8}\b|\b(?:oklch|oklab|rgba?|hsla?|hwb|lab|lch)\(/g);
    if (raw) fail(name, `holds a raw color (${raw[0]}): use a --map-* role.`);
    for (const match of css.matchAll(/var\(\s*--([\w-]+)\s*(,)?/g)) {
      const [, varName, fallback] = match;
      if (own.has(varName) || fallback) continue;
      if (varName.startsWith("map-")) used.add(varName.slice(4));
      else fail(name, `uses --${varName}: it paints with --map-* roles only.`);
    }
  }
  // The scripts read roles too (Mermaid's theme); properties written by JS (e.g. --map-fit-height) are engine-owned.
  const scripts = readdirSync(join(here, "js")).map((file) =>
    readFileSync(join(here, "js", file), "utf8"),
  );
  for (const src of scripts)
    for (const [, name] of src.matchAll(/\.setProperty\(\s*"--([\w-]+)"/g)) own.add(name);
  for (const src of scripts)
    for (const [, name] of src.matchAll(/"--map-([\w-]+)"/g))
      if (!own.has(`map-${name}`)) used.add(name);
  for (const role of used)
    if (!(role in mapped))
      fail(
        "tokens.roles",
        `${role}: styles/ paints with --map-${role}, and no token is mapped to it.`,
      );
  for (const [role, token] of Object.entries(mapped)) {
    if (!used.has(role))
      fail("tokens.roles", `${role}: no such role (the viewer uses ${[...used].join(", ")}).`);
    else if (!tokens.names.has(token.replace(/^--/, "")))
      fail("tokens.roles", `${role}: ${token} is not defined by the token files.`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { problems, summary } = await runCheck(process.argv[2] ?? "");
  if (problems.length) {
    console.error(`atlas: ${problems.length} problem${problems.length === 1 ? "" : "s"}`);
    for (const problem of problems) console.error(`  ${problem}`);
    process.exitCode = 1;
  } else {
    console.log(summary);
  }
}
