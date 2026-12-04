import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { parseImageSize, validateManifest } from "./annotate-image.mjs";
import { escapeHtml, runCli } from "./cli.mjs";
import { compileMaps } from "./walkthrough-maps.mjs";
import { parseWalkthroughMarkdown, stepperHtml } from "./walkthrough-md.mjs";

export { parseWalkthroughMarkdown };

const runtime = new URL("../assets/walkthrough/", import.meta.url);
const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isDataUri = (path) => typeof path === "string" && /^data:/i.test(path);
export function safeJsonForScript(value) {
  return JSON.stringify(value).replace(/<|-->|\u2028|\u2029/g, (match) => ({
    "<": "\\u003c", "-->": "--\\u003e", "\u2028": "\\u2028", "\u2029": "\\u2029",
  })[match]);
}

function mapMedia(walkthrough, map) {
  return {
    ...walkthrough,
    steps: (walkthrough.steps ?? []).map((step) => ({
      ...map(step),
      ...(step.media === undefined ? {} : { media: step.media.map(map) }),
    })),
    evidence: (walkthrough.evidence ?? []).map(map),
  };
}

export function resolveShots(walkthrough, screens = {}) {
  return mapMedia(walkthrough, (item) => {
    if (!Object.hasOwn(item, "shot")) return item;
    const { shot } = item;
    if (!isRecord(shot) && typeof shot !== "string") {
      throw new Error("Expected shot to be an ID or an object.");
    }
    if (isRecord(shot) && !Object.hasOwn(shot, "ref")) return item;
    const { ref, ...overrides } = typeof shot === "string" ? { ref: shot } : shot;
    if (typeof ref !== "string" || !Object.hasOwn(screens, ref)) {
      throw new Error(`Unknown shot ID ${JSON.stringify(ref)} in screens manifest.`);
    }
    return { ...item, shot: { ...screens[ref], ...overrides } };
  });
}

function renderNav(nav) {
  if (!Array.isArray(nav)) throw new Error("Expected nav to be an array.");
  if (nav.length < 2) return "";
  const buttons = nav.map(({ view, label, countKey, count }, index) => {
    if (typeof view !== "string" || !view || typeof label !== "string" || !label) {
      throw new Error("Each nav entry needs a view and label.");
    }
    if (countKey !== undefined && !["steps", "evidence"].includes(countKey)) {
      throw new Error(`Unknown nav countKey ${JSON.stringify(countKey)}; use "steps" or "evidence".`);
    }
    const current = index === 0 ? ' aria-current="page"' : "";
    const badge = countKey
      ? ` <span class="nav-count" data-count="${countKey}"></span>`
      : count === undefined ? "" : ` <span class="nav-count">${escapeHtml(count)}</span>`;
    return `      <button type="button" class="nav-btn" data-view="${escapeHtml(view)}"${current}>${escapeHtml(label)}${badge}</button>`;
  }).join("\n");
  return `    <nav class="topnav" aria-label="Walkthrough sections">\n${buttons}\n    </nav>`;
}

export function compileWalkthrough(walkthrough, { template, shellCss, shellJs, views, extraCss = "", root = process.cwd() }) {
  const { title, brand, stamp, nav = [], steps = [], evidence = [] } = walkthrough;
  if (typeof title !== "string" || !title.trim() || typeof brand !== "string" || !brand.trim()) {
    throw new Error("Expected a non-empty title and brand.");
  }
  const compiled = compileMaps(walkthrough, views, root);
  const slots = {
    TITLE: escapeHtml(title),
    BRAND_TITLE: escapeHtml(brand),
    BRAND_META: stamp ? `\n      <span class="brand-meta">${escapeHtml(stamp)}</span>` : "",
    TOPNAV: renderNav(nav),
    SHELL_CSS: shellCss.trimEnd(),
    EXTRA_CSS: extraCss.trimEnd(),
    VIEWS_HTML: compiled.views.trimEnd(),
    DATA_JS: [
      `const INSPECTORS = ${safeJsonForScript(compiled.inspectors)};`,
      `const STEPS = ${safeJsonForScript(steps)};`,
      `const EVIDENCE = ${safeJsonForScript(evidence)};`,
    ].join("\n"),
    SHELL_JS: shellJs.trimEnd(),
  };
  return template.replace(/<!-- SLOT:([A-Z_]+) -->/g, (_, name) => slots[name]);
}

function readJson(path) {
  const source = readFileSync(path, "utf8");
  try {
    const data = JSON.parse(source);
    if (isRecord(data)) return data;
    throw new Error("expected a JSON object");
  } catch (error) {
    throw new Error(`${path}: ${error.message}`);
  }
}

function checkScreens(screens, path) {
  const images = new Map();
  const localShots = Object.fromEntries(Object.entries(screens).filter(([, shot]) => !isDataUri(shot.image)));
  for (const { image } of Object.values(localShots)) {
    if (typeof image !== "string" || !image || images.has(image)) continue;
    try {
      images.set(image, parseImageSize(readFileSync(resolve(dirname(path), image))));
    } catch (error) {
      images.set(image, error);
    }
  }
  const errors = validateManifest(localShots, images);
  if (errors.length) throw new Error(`${path}:\n  ${errors.join("\n  ")}`);
}

function rebaseMedia(root, outDir) {
  const rebase = (path) => {
    if (typeof path !== "string" || !path || isDataUri(path)) return path;
    if (!isAbsolute(path) && /^[a-z][a-z\d+.-]*:/i.test(path)) {
      throw new Error(`Use a local media path or data URI, not ${JSON.stringify(path)}.`);
    }
    return relative(outDir, resolve(root, path)).split(sep).map(encodeURIComponent).join("/");
  };
  return (fields, item) => Object.fromEntries(
    Object.entries(item).map(([key, value]) => [key, fields.includes(key) ? rebase(value) : value]),
  );
}

function rebaseWalkthrough(walkthrough, root, outDir) {
  const rebase = rebaseMedia(root, outDir);
  return mapMedia(walkthrough, (item) => {
    const media = rebase(["src"], item);
    if (isRecord(item.shot)) media.shot = rebase(["image"], item.shot);
    if (isRecord(item.video)) media.video = rebase(["src", "poster", "vtt"], item.video);
    return media;
  });
}

function readExtraCss(root, configured) {
  const path = resolve(root, configured ?? "extra.css");
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    if (configured === undefined && error.code === "ENOENT") return "";
    throw error;
  }
}

function writeAtomic(out, html) {
  mkdirSync(dirname(out), { recursive: true });
  const temp = join(dirname(out), `.${basename(out)}.${randomUUID()}.tmp`);
  try {
    writeFileSync(temp, html, { flag: "wx" });
    renameSync(temp, out);
  } finally {
    rmSync(temp, { force: true });
  }
}

const starter = {
  title: "Topic Name: Interactive Walkthrough",
  brand: "Topic Name",
  nav: [
    { view: "overview", label: "Overview" },
    { view: "steps", label: "Walkthrough", countKey: "steps" },
  ],
  steps: [{ title: "Start here", caption: "Say what happens in the first step." }],
};

const starterViews = `  <section id="view-overview" class="view">
    <div class="view-header">
      <h1>Topic name: the main point</h1>
      <p class="lead">Say what the reader will see and why it matters.</p>
    </div>
  </section>

  <section id="view-steps" class="view">
    <div class="view-header">
      <h1>Walkthrough</h1>
    </div>
    ${stepperHtml.replace(/\n/g, "\n    ")}
  </section>
`;

function init(dir, force, json) {
  const files = json ? [
    [join(dir, "walkthrough.json"), JSON.stringify(starter, null, 2) + "\n"],
    [join(dir, "views.html"), starterViews],
  ] : [[join(dir, "walkthrough.md"), readFileSync(new URL("starter.md", runtime), "utf8")]];
  for (const [file] of files) {
    if (!force && existsSync(file)) throw new Error(`${file} already exists. Pass --force to overwrite it.`);
  }
  mkdirSync(dir, { recursive: true });
  for (const [file, data] of files) writeFileSync(file, data, { flag: force ? "w" : "wx" });
  console.log(`Created ${files.map(([file]) => basename(file)).join(" and ")} in ${dir}.`);
}

const help = `Build an offline Atlas walkthrough or scaffold its source.

  node build-walkthrough.mjs --in <walkthrough.md|walkthrough.json|dir> --out <index.html>
      [--no-check-screens]
  node build-walkthrough.mjs --init <target-dir> [--json] [--force]

  --in                Source file, or a directory (walkthrough.md before walkthrough.json).
  --out               Bundle the shell, views, data and CSS into this HTML file.
  --no-check-screens  Skip dimensions and region checks for local manifest images.
  --init              Write a small starter walkthrough.md.
  --json              Use the walkthrough.json and views.html starter with --init.
  --force             Let --init overwrite existing starter files.

For JSON, views defaults to views.html. extra.css is included if present; an
explicit extraCss or screens path must exist. Files are relative to the source.
Media paths are rebased relative to --out; data URIs stay inline.
Keep any linked media beside the output if you move or share it.
`;

function main() {
  const { values: flags } = parseArgs({
    options: {
      in: { type: "string" }, out: { type: "string" }, init: { type: "string" },
      force: { type: "boolean" }, json: { type: "boolean" }, "no-check-screens": { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });
  if (flags.help) return console.log(help.trimEnd());
  if (flags.init && !flags.in && !flags.out && !flags["no-check-screens"]) {
    return init(flags.init, flags.force, flags.json);
  }
  if (!flags.in || !flags.out || flags.init || flags.force || flags.json) {
    throw new Error("Supply --in and --out, or use --init. See --help.");
  }

  const input = resolve(flags.in);
  const source = statSync(input).isDirectory()
    ? join(input, existsSync(join(input, "walkthrough.md")) ? "walkthrough.md" : "walkthrough.json")
    : input;
  const root = dirname(source);
  const out = resolve(flags.out);
  const outDir = dirname(out);
  const { manifest: walkthrough, viewsHtml, extraCss } = /\.md$/i.test(source)
    ? parseWalkthroughMarkdown(readFileSync(source, "utf8"))
    : { manifest: readJson(source) };
  const screensPath = walkthrough.screens === undefined ? null : resolve(root, walkthrough.screens);
  let screens = {};
  if (screensPath) {
    screens = readJson(screensPath);
    for (const [id, shot] of Object.entries(screens)) {
      if (!isRecord(shot)) throw new Error(`${screensPath}: shot ${JSON.stringify(id)} must be an object.`);
    }
    if (!flags["no-check-screens"]) checkScreens(screens, screensPath);
    const rebase = rebaseMedia(dirname(screensPath), outDir);
    screens = Object.fromEntries(Object.entries(screens).map(([id, shot]) => [id, rebase(["image"], shot)]));
  }

  const data = resolveShots(rebaseWalkthrough(walkthrough, root, outDir), screens);
  const html = compileWalkthrough(data, {
    template: readFileSync(new URL("template.html", runtime), "utf8"),
    shellCss: readFileSync(new URL("shell.css", runtime), "utf8"),
    shellJs: readFileSync(new URL("shell.js", runtime), "utf8"),
    views: viewsHtml ?? readFileSync(resolve(root, walkthrough.views ?? "views.html"), "utf8"),
    extraCss: readExtraCss(root, extraCss ?? walkthrough.extraCss),
    root,
  });
  writeAtomic(out, html);
  console.log(`Wrote ${flags.out}.`);
}

runCli(import.meta, main);
