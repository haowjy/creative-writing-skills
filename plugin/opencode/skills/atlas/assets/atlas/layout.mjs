#!/usr/bin/env node
/**
 * Lays out atlas pages with ELK layered and prints or writes their `%% at` box position lines.
 * Usage:
 *   node tools/atlas/layout.mjs <config> [page...] [--write] [--only-missing]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { layoutPage } from "./js/layout.js";
import { loadLevelPages, positionLines, replacePositionLines } from "./js/pages.js";

const usage = `Usage:
  node layout.mjs <path to atlas.config.mjs> [page...] [--write] [--only-missing]

Options:
  --write          Write %% at lines into each page file in place
  --only-missing   Keep existing %% at positions and place only boxes without one
  -h, --help       Show this help`;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    write: { type: "boolean", default: false },
    "only-missing": { type: "boolean", default: false },
    help: { type: "boolean", short: "h", default: false },
  },
});

if (values.help || positionals.length === 0) {
  console.log(usage);
  process.exit(values.help ? 0 : 1);
}

const [rawConfig, ...requestedPages] = positionals;
const configFile = resolve(rawConfig);
const config = (await import(pathToFileURL(configFile).href)).default;
const repo = resolve(dirname(configFile), config.root ?? ".");
const read = async (repoPath) => readFileSync(join(repo, repoPath), "utf8");

const { levels } = await loadLevelPages(read, config.pagesDir);
const flowcharts = new Map(
  [...levels].filter(([, level]) => level.page.mermaid?.type === "flowchart"),
);

let targets;
if (requestedPages.length) {
  targets = [];
  for (const raw of requestedPages) {
    const id = raw.replace(/\.md$/, "");
    const level = flowcharts.get(id);
    if (!level) {
      console.error(
        `atlas layout: unknown page "${raw}". Available: ${[...flowcharts.keys()].join(", ")}`,
      );
      process.exit(1);
    }
    targets.push(level);
  }
} else {
  targets = [...flowcharts.values()];
}

for (const level of targets) {
  const { nodes, positions: existing } = level.page.mermaid;
  if (!nodes.length) continue;
  const authored = values["only-missing"]
    ? new Map(existing.map(({ id, x, y }) => [id, { x, y }]))
    : new Map();
  const laid = await layoutPage(level.page, authored);
  const lines = positionLines(laid.positions);
  if (values.write) {
    const file = join(repo, level.path);
    const updated = replacePositionLines(readFileSync(file, "utf8"), lines);
    if (updated === null) {
      console.error(`atlas layout: ${level.path} has no closed mermaid block.`);
      process.exit(1);
    }
    writeFileSync(file, updated, "utf8");
    console.log(
      `wrote ${level.path} (${nodes.length} boxes, ${Math.round(laid.bounds.x1 - laid.bounds.x0)}x${Math.round(laid.bounds.y1 - laid.bounds.y0)})`,
    );
  } else {
    console.log(`# ${level.id} (${level.path})`);
    console.log(lines);
    if (targets.length > 1) console.log("");
  }
}
