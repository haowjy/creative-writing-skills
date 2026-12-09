import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { runCli } from "./cli.mjs";

const assets = fileURLToPath(new URL("../assets/", import.meta.url));

export const TEMPLATES = Object.freeze({
  editorial: "A single page for a short, image-led explanation.",
  tabbed: "Separate views for a map, walkthrough, and evidence.",
  canvas: "A map-first guide with a Read | Map toggle.",
  scrolly: "A scrolling narrative with a map beside the story.",
  doc: "A single-document Markdown reader with ToC and embedded maps.",
  multidoc: "A multi-document handbook with sidebar, search, and ToC.",
  "catch-up": "A living page of what's going on and what waits on the reader.",
});

export const runtime = {
  "atlas/vendor/react-18.3.1.production.min.js": "react.min.js",
  "atlas/vendor/react-dom-18.3.1.production.min.js": "react-dom.min.js",
  "atlas/js/jsx-runtime.js": "jsx-runtime.js",
  "atlas/vendor/xyflow-react-12.12.0.umd.js": "xyflow.min.js",
  "atlas/vendor/xyflow-react-12.12.0-base.css": "xyflow-base.css",
  "atlas/styles/map.css": "atlas-map.css",
  "atlas/vendor/elk-0.10.0.bundled.js": "elk.bundled.js",
  "explainer/atlas-map.js": "atlas-map.js",
};

export const optional = {
  "atlas/vendor/marked.min.js": "marked.min.js",
  "explainer/explainer-base.css": "explainer-base.css",
  "explainer/explainer-base.js": "explainer-base.js",
  "explainer/explainer-docs.css": "explainer-docs.css",
  "explainer/explainer-docs.js": "explainer-docs.js",
  "explainer/explainer-shell.css": "explainer-shell.css",
  "explainer/explainer-shell.js": "explainer-shell.js",
  "explainer/explainer-media.css": "explainer-media.css",
  "explainer/explainer-media.js": "explainer-media.js",
};

// Pinned public builds of the vendored libraries, byte-identical to the files in atlas/vendor/,
// for a page published where its files must stay small (publish-artifact.mjs).
export const cdn = {
  "atlas/vendor/react-18.3.1.production.min.js":
    "https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js",
  "atlas/vendor/react-dom-18.3.1.production.min.js":
    "https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js",
  "atlas/vendor/xyflow-react-12.12.0.umd.js":
    "https://cdn.jsdelivr.net/npm/@xyflow/react@12.12.0/dist/umd/index.js",
  "atlas/vendor/elk-0.10.0.bundled.js":
    "https://cdn.jsdelivr.net/npm/elkjs@0.10.0/lib/elk.bundled.js",
  "atlas/vendor/marked.min.js": "https://cdn.jsdelivr.net/npm/marked@18.2.0/lib/marked.umd.js",
};

function selectedOptional(html, targetDir = null) {
  const picked = new Map(
    Object.entries(optional).filter(
      ([, name]) =>
        html.includes(name) || (targetDir && existsSync(join(targetDir, "assets", name))),
    ),
  );
  if ([...picked.values()].some((name) => name.startsWith("explainer-"))) {
    picked.set("explainer/explainer-base.css", "explainer-base.css");
    picked.set("explainer/explainer-base.js", "explainer-base.js");
  }
  return [...picked.entries()];
}

function copyAssets(targetDir, extra) {
  const destination = join(targetDir, "assets");
  mkdirSync(destination, { recursive: true });
  for (const [source, name] of [...Object.entries(runtime), ...extra]) {
    copyFileSync(join(assets, source), join(destination, name));
  }
}

export function initExplainer(targetDir, { template = "editorial", force = false } = {}) {
  if (!Object.hasOwn(TEMPLATES, template)) {
    throw new Error(`Unknown template "${template}". Use --list to see available templates.`);
  }
  const source = join(assets, "templates", template);
  const html = readFileSync(join(source, "index.html"), "utf8");
  const extra = selectedOptional(html);
  if (!force) {
    const starterFiles = readdirSync(source, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => relative(source, join(entry.parentPath, entry.name)));
    const runtimeFiles = [...Object.values(runtime), ...extra.map(([, name]) => name)].map((name) =>
      join("assets", name),
    );
    const taken = [...starterFiles, ...runtimeFiles].filter((file) =>
      existsSync(join(targetDir, file)),
    );
    if (taken.length) {
      throw new Error(
        `${targetDir} already has ${taken.join(", ")}. Pass --force to overwrite them with the starter's files.`,
      );
    }
  }

  cpSync(source, targetDir, { recursive: true });
  copyAssets(targetDir, extra);
}

export function refreshAssets(targetDir) {
  const index = join(targetDir, "index.html");
  if (!existsSync(index)) throw new Error(`No explainer at ${targetDir}: it has no index.html.`);
  const html = readFileSync(index, "utf8");
  copyAssets(targetDir, selectedOptional(html, targetDir));
}

const usage = `Usage:
  node init-explainer.mjs --list
  node init-explainer.mjs [--template <name>] [--force] <target-dir>
  node init-explainer.mjs --refresh-assets <target-dir>

The default template is editorial.`;

runCli(import.meta, () => {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      list: { type: "boolean" },
      template: { type: "string" },
      force: { type: "boolean" },
      "refresh-assets": { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });

  const [targetDir] = positionals;
  const optionCount = Object.keys(values).length;
  if (values.help) {
    console.log(usage);
    return;
  }

  if (values.list) {
    if (positionals.length || optionCount !== 1) throw new Error(usage);
    for (const [name, description] of Object.entries(TEMPLATES)) {
      console.log(`${name.padEnd(10)} ${description}`);
    }
    return;
  }

  if (positionals.length !== 1) throw new Error(usage);
  if (values["refresh-assets"]) {
    if (optionCount !== 1) throw new Error(usage);
    refreshAssets(targetDir);
    console.log(`Refreshed runtime assets in ${join(targetDir, "assets")}`);
    return;
  }

  initExplainer(targetDir, values);
  console.log(`Copied the ${values.template ?? "editorial"} starter to ${targetDir}`);
});
