import { existsSync } from "node:fs";
import { join } from "node:path";
import { readImports, under, workspacePackages } from "./imports.mjs";
import { unitOf, withoutFences } from "./js/pages.js";

export function checkDependencies({
  repo,
  read,
  pagesDir,
  dependenciesPage,
  rules,
  gitFiles,
  directoriesMatching,
  imports,
  importOptions,
  fail,
}) {
  const fileRules = rules.filter((r) => r.files);
  const rows = [];
  const breaks = new Map();
  // Read apart from `imports`: a `files` directory outside every box must not feed the unit rules.
  const fileImports = readImports(
    repo,
    fileRules.map((r) => r.files),
    importOptions,
  );
  const packages = workspacePackages(repo, importOptions.workspaceDirs);

  const addBreak = (rule, from, to, file) => {
    const key = `${rule}|${from}|${to}`;
    if (!breaks.has(key)) breaks.set(key, { rule, from, to, files: new Set() });
    breaks.get(key).files.add(file);
  };
  const nameOf = (unit) => unit.split("/").at(-1);
  /**
   * A file rule's `to` entries as { name, reaches }: a workspace package (also reached by a path into its directory), a
   * package subpath (matched on the specifier as written) or a tracked repo path (matched on where the import resolves
   * to, named by its last segment). An entry that is none of these would pin nothing.
   */
  const fileTargets = (rule) => {
    const targets = [];
    for (const entry of rule.to) {
      if (packages.has(entry))
        targets.push({ name: entry, reaches: (i) => under(i.to, packages.get(entry)) });
      else if ([...packages.keys()].some((name) => entry.startsWith(`${name}/`)))
        targets.push({
          name: entry,
          reaches: (i) => i.spec === entry || i.spec.startsWith(`${entry}/`),
        });
      else if (gitFiles.some((f) => under(f, entry)))
        targets.push({ name: nameOf(entry), reaches: (i) => under(i.to, entry) });
      else
        fail(
          "config dependencies.rules",
          `"${rule.rule}": to ${entry} is no workspace package, package subpath or tracked path.`,
        );
    }
    if (new Set(targets.map((t) => t.name)).size < targets.length)
      fail(
        "config dependencies.rules",
        `"${rule.rule}": two "to" entries share a last segment, which would merge their rows.`,
      );
    return targets;
  };
  // Breaks name a unit by its last path segment, so two units of one glob with the same one would merge their rows.
  const unitRules = rules.filter((r) => !r.files);
  for (const glob of new Set(unitRules.flatMap((r) => [r.cycle, r.from, r.to].filter(Boolean)))) {
    const seen = new Map();
    for (const unit of directoriesMatching(glob)) {
      const other = seen.get(nameOf(unit));
      if (other) {
        fail(
          "config dependencies.rules",
          `"${glob}" matches both ${other} and ${unit}, which share the name "${nameOf(unit)}" in the breaks table: narrow the glob so each unit has its own last segment.`,
        );
        break;
      }
      seen.set(nameOf(unit), unit);
    }
  }
  /** How a break of each rule reads in a failure. */
  const describe = (b) => {
    const rule = rules.find((r) => r.rule === b.rule);
    if (rule.files) return `${rule.files}/${b.from} importing ${b.to}`;
    return rule.cycle
      ? `${b.from} importing ${b.to} inside a cycle`
      : `${b.from} importing ${b.to}`;
  };
  for (const rule of rules) {
    if (rule.files) {
      if (!existsSync(join(repo, rule.files)))
        fail("config dependencies.rules", `"${rule.rule}": files ${rule.files} doesn't exist.`);
      const targets = fileTargets(rule);
      for (const i of fileImports) {
        if (!under(i.from, rule.files)) continue;
        const file = i.from.slice(rule.files.length + 1);
        for (const t of targets) if (t.reaches(i)) addBreak(rule.rule, file, t.name, file);
      }
    } else if (rule.cycle) {
      const graph = new Map();
      const edgeFiles = new Map();
      for (const i of imports) {
        if (i.typeOnly) continue;
        const from = unitOf(i.from, rule.cycle);
        const to = unitOf(i.to, rule.cycle);
        if (!from || !to || from === to) continue;
        if (!graph.has(from)) graph.set(from, new Set());
        graph.get(from).add(to);
        edgeFiles.set(`${from}|${to}`, [...(edgeFiles.get(`${from}|${to}`) ?? []), i.from]);
      }
      const component = stronglyConnected(graph);
      for (const [from, targets] of graph)
        for (const to of targets)
          if (component.get(from) === component.get(to))
            for (const file of edgeFiles.get(`${from}|${to}`))
              addBreak(rule.rule, nameOf(from), nameOf(to), file);
    } else {
      for (const i of imports) {
        const from = unitOf(i.from, rule.from);
        const to = unitOf(i.to, rule.to);
        if (!i.typeOnly && from && to && from !== to)
          addBreak(rule.rule, nameOf(from), nameOf(to), i.from);
      }
    }
  }

  const TABLES = [
    { name: "unit", header: ["from", "to", "rule", "example file"], needed: true },
    // With several file rules the third column says which one a row is of; with one, the section heading does.
    ...(fileRules.length
      ? [
          {
            name: "file",
            header: fileRules.length > 1 ? ["file", "imports", "rule"] : ["file", "imports"],
            needed: true,
          },
        ]
      : []),
  ];
  const seen = new Set();
  let table = null;
  withoutFences(read(`${pagesDir}/${dependenciesPage}`))
    .split("\n")
    .forEach((text, i) => {
      if (!text.trim().startsWith("|")) return;
      const cells = text
        .trim()
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((c) => c.trim().replaceAll("`", ""));
      if (cells.every((c) => /^:?-+:?$/.test(c))) return;
      const header = TABLES.find((t) => t.header[0] === cells[0].toLowerCase());
      if (header) {
        table = header;
        if (cells.map((c) => c.toLowerCase()).join("|") !== header.header.join("|"))
          fail(
            `${dependenciesPage}:${i + 1}`,
            `the table header must be: | ${header.header.join(" | ")} |`,
          );
        else seen.add(header.name);
        return;
      }
      rows.push({ cells, line: i + 1, table });
    });
  for (const t of TABLES)
    if (t.needed && !seen.has(t.name))
      fail(dependenciesPage, `has no ${t.name} table (| ${t.header.join(" | ")} |).`);

  const matched = new Set();
  for (const row of rows) {
    const where = `${dependenciesPage}:${row.line}`;
    if (!row.table) {
      fail(where, "a table row above any table header.");
      continue;
    }
    const isFile = row.table.name === "file";
    const known = rules.filter((r) => Boolean(r.files) === isFile).map((r) => r.rule);
    if (row.cells.length !== row.table.header.length) {
      fail(where, `a row has ${row.table.header.length} cells: ${row.table.header.join(", ")}.`);
      continue;
    }
    const [from, to, rule = fileRules[0].rule, example = from] = row.cells;
    if (!known.includes(rule)) {
      fail(where, `rule "${rule}" isn't one of: ${known.join("; ")}.`);
      continue;
    }
    const key = `${rule}|${from}|${to}`;
    const found = breaks.get(key);
    if (matched.has(key)) fail(where, `${from} to ${to} (${rule}) has two rows.`);
    else if (!found)
      fail(
        where,
        `stale row: ${from} to ${to} is no break of "${rule}" today. Delete the row${isFile ? "" : "; `from` and `to` name the last segment of the directory (a single unit)"}.`,
      );
    else if (!found.files.has(example))
      fail(
        where,
        `example file ${example} doesn't break "${rule}" from ${from} to ${to}${existsSync(join(repo, example)) ? "" : " (it doesn't exist)"}; one that does: ${[...found.files][0]}.`,
      );
    matched.add(key);
  }
  for (const [key, b] of breaks)
    if (!matched.has(key))
      fail(
        dependenciesPage,
        `new break, a regression of "${b.rule}": ${describe(b)}${rules.find((r) => r.rule === b.rule).files ? "" : ` (${[...b.files][0]})`}. Remove the import first; add a row only if the break is accepted.`,
      );
  return rows.length;
}

/** Tarjan: node → component number; nodes in one cycle share one, and a lone node gets its own. */
function stronglyConnected(adjacency) {
  const index = new Map();
  const low = new Map();
  const onStack = new Set();
  const stack = [];
  const result = new Map();
  let counter = 0;
  let components = 0;
  const visit = (v) => {
    index.set(v, counter);
    low.set(v, counter++);
    stack.push(v);
    onStack.add(v);
    for (const w of adjacency.get(v) ?? []) {
      if (!index.has(w)) {
        visit(w);
        low.set(v, Math.min(low.get(v), low.get(w)));
      } else if (onStack.has(w)) low.set(v, Math.min(low.get(v), index.get(w)));
    }
    if (low.get(v) === index.get(v)) {
      let w;
      do {
        w = stack.pop();
        onStack.delete(w);
        result.set(w, components);
      } while (w !== v);
      components++;
    }
  };
  for (const v of adjacency.keys()) if (!index.has(v)) visit(v);
  return result;
}
