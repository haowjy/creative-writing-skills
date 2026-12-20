import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";
import { runCli } from "./cli.mjs";
import { parseAtlas, suggestId } from "./parser.js";

const EXTERNAL_RE = /^(https?:|data:|mailto:|#)/i;
// What each kind of page reference may point at, and how a broken one is reported.
const LINK_KINDS = {
  anchor: { label: "link", prefix: "#", scopes: ["items", "views", "headings"] },
  opens: { label: "Opens target", prefix: "", scopes: ["items", "views"], orHtml: true },
  ref: { label: "@ reference", prefix: "@", scopes: ["items"] },
  focus: { label: "focus view", prefix: "", scopes: ["views"] },
  parent: { label: "parent page", prefix: "", scopes: [], orHtml: true },
};
const SCOPE_NAMES = { items: "item", views: "view", headings: "heading" };

function isExternalRef(ref) {
  return EXTERNAL_RE.test(String(ref || "").trim());
}

function stripQueryHash(ref) {
  return String(ref).split(/[?#]/, 1)[0];
}

function validateShotManifest(manifestPath, shotId, line, errors) {
  let raw;
  try {
    raw = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch (err) {
    errors.push({
      line,
      message: `Invalid JSON in shot manifest "${manifestPath}": ${err.message}`,
    });
    return;
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    errors.push({ line, message: `Shot manifest "${manifestPath}" must be a JSON object` });
    return;
  }
  const keys = Object.keys(raw);
  if (keys.length === 0) {
    errors.push({ line, message: `Shot manifest "${manifestPath}" contains no shots` });
    return;
  }
  const key = shotId || keys[0];
  const entry = raw[key];
  if (!entry || typeof entry !== "object") {
    errors.push({
      line,
      message: `Shot "${key}" not found in manifest "${manifestPath}"`,
    });
    return;
  }
  if (!entry.image || typeof entry.image !== "string") {
    errors.push({ line, message: `Shot "${key}" in manifest is missing "image"` });
  } else if (!isExternalRef(entry.image)) {
    const imgPath = resolve(dirname(manifestPath), stripQueryHash(entry.image));
    if (!existsSync(imgPath)) {
      errors.push({
        line,
        message: `Shot "${key}" image not found: ${entry.image}`,
      });
    }
  }
  if (
    !Number.isInteger(entry.width) ||
    entry.width <= 0 ||
    !Number.isInteger(entry.height) ||
    entry.height <= 0
  ) {
    errors.push({
      line,
      message: `Shot "${key}" in manifest needs positive integer width and height`,
    });
  }
  if (!Array.isArray(entry.regions)) {
    errors.push({ line, message: `Shot "${key}" in manifest needs a "regions" array` });
  } else {
    for (const [idx, r] of entry.regions.entries()) {
      if (
        !r ||
        typeof r.label !== "string" ||
        !r.label.trim() ||
        !Number.isFinite(r.x) ||
        !Number.isFinite(r.y) ||
        !Number.isFinite(r.w) ||
        !Number.isFinite(r.h) ||
        r.w <= 0 ||
        r.h <= 0
      ) {
        errors.push({
          line,
          message: `Shot "${key}" region #${idx + 1} in manifest is malformed`,
        });
      }
    }
  }
}

export function checkAtlasFile(filePath) {
  const absPath = resolve(filePath);
  const dir = dirname(absPath);
  const content = readFileSync(absPath, "utf8");
  const doc = parseAtlas(content);
  const errors = [...doc.errors];

  if (!doc.hasMarkdownScript) {
    const alreadyReported = errors.some((e) => e.message.includes("text/markdown"));
    if (!alreadyReported) {
      errors.push({ line: 1, message: 'Missing <script type="text/markdown"> block' });
    }
  }

  const scopes = {
    items: new Set(doc.items.keys()),
    views: new Set(doc.viewsById.keys()),
    headings: new Set(doc.headings.map((hd) => hd.id)),
  };
  for (const link of doc.links) {
    const kind = LINK_KINDS[link.kind];
    if (kind.scopes.some((scope) => scopes[scope].has(link.target))) continue;
    if (kind.orHtml) {
      if (isExternalRef(link.target)) continue;
      const clean = stripQueryHash(link.target);
      if (clean.endsWith(".html") && existsSync(resolve(dir, clean))) continue;
    }
    const where = link.from
      ? ` on "${link.from}"`
      : link.sourceView
        ? ` in "${link.sourceView}"`
        : "";
    const names = kind.scopes.map((scope) => SCOPE_NAMES[scope]);
    const expected = names.length
      ? `no ${names.join(" or ")} "${link.target}"${kind.orHtml ? " or existing .html file" : ""}`
      : `file "${link.target}" not found`;
    const hint = suggestId(
      link.target,
      kind.scopes.flatMap((scope) => [...scopes[scope]]),
    );
    errors.push({
      line: link.line,
      message: `Broken ${kind.label} "${kind.prefix}${link.target}"${where} (${expected}${hint ? `; did you mean "${hint}"?` : ""})`,
    });
  }

  for (const asset of doc.assets) {
    if (isExternalRef(asset.path)) continue;
    const clean = stripQueryHash(asset.path);
    const full = resolve(dir, clean);
    if (!existsSync(full)) {
      errors.push({
        line: asset.line,
        message: `Missing ${asset.kind} asset: ${asset.path}`,
      });
      continue;
    }
    if (asset.kind === "manifest") {
      validateShotManifest(full, asset.shotId, asset.line, errors);
    }
  }

  const graphs = doc.blocks.filter((b) => b.type === "graph");
  const totalNodes = graphs.reduce((acc, g) => acc + g.nodes.length, 0);

  return {
    ok: errors.length === 0,
    file: filePath,
    errors: errors.sort((a, b) => a.line - b.line),
    summary: {
      graphs: graphs.length,
      nodes: totalNodes,
      blocks: doc.blocks.length,
    },
  };
}

const help = `Validate one or more Atlas HTML pages (fail-closed).

  node atlas-check.mjs <file.html> [more.html ...]

Checks <script type="text/markdown">, directive syntax, duplicate item and view IDs,
graph node/edge/group references, #id links, @id references, Opens, focus, and parent targets,
relative media/image paths, chart JSON, and shot manifests.
Exits 1 with path:line: message on any error.
`;

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: "boolean", short: "h" },
    },
  });
  if (values.help || positionals.length === 0) {
    console.log(help.trimEnd());
    if (positionals.length === 0 && !values.help) process.exitCode = 1;
    return;
  }

  let failed = false;
  for (const file of positionals) {
    if (!existsSync(file)) {
      console.error(`${file}:1: File not found`);
      failed = true;
      continue;
    }
    const result = checkAtlasFile(file);
    if (!result.ok) {
      failed = true;
      for (const err of result.errors) {
        console.error(`${file}:${err.line}: ${err.message}`);
      }
    } else {
      const { graphs, nodes, blocks } = result.summary;
      console.log(`OK: ${file} (${graphs} graphs, ${nodes} nodes, ${blocks} blocks)`);
    }
  }
  if (failed) process.exitCode = 1;
}

runCli(import.meta, main);
