import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const atlasJsDir = resolve(here, "../assets/atlas/js");
const explainerDir = resolve(here, "../assets/explainer");
const defaultOut = resolve(explainerDir, "atlas-map.js");

const MODULES = [
  { id: "./dom.js", file: resolve(atlasJsDir, "dom.js") },
  { id: "./palette.js", file: resolve(atlasJsDir, "palette.js") },
  { id: "./pages.js", file: resolve(atlasJsDir, "pages.js") },
  { id: "./frames.js", file: resolve(atlasJsDir, "frames.js") },
  { id: "./layout.js", file: resolve(atlasJsDir, "layout.js") },
  { id: "./route-grid.js", file: resolve(atlasJsDir, "route-grid.js") },
  { id: "./routes.js", file: resolve(atlasJsDir, "routes.js") },
  { id: "./fullscreen.js", file: resolve(atlasJsDir, "fullscreen.js") },
  { id: "./map-panel.js", file: resolve(atlasJsDir, "map-panel.js") },
  { id: "./map.js", file: resolve(atlasJsDir, "map.js") },
  { id: "./mount-maps.js", file: resolve(explainerDir, "mount-maps.js") },
];

function transformModule(source) {
  const exported = [];
  let out = source.replace(
    /^import\s+\{([^}]+)\}\s+from\s+"((?:\.\.\/atlas\/js\/|\.\/)[^"]+)";\s*$/gm,
    (_, names, spec) => {
      const normalized = spec.replace(/^\.\.\/atlas\/js\//, "./");
      const bindings = names
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => s.replace(/\s+as\s+/, ": "))
        .join(", ");
      return `const { ${bindings} } = __require(${JSON.stringify(normalized)});`;
    },
  );
  out = out.replace(
    /^export\s+(async\s+function|function|const)\s+([A-Za-z_$][\w$]*)/gm,
    (_, kw, name) => {
      exported.push(name);
      return `${kw} ${name}`;
    },
  );
  out = out.replace(/^export\s+\{([^}]+)\};\s*$/gm, (_, names) => {
    for (const part of names.split(",")) {
      const name = part.trim();
      if (name) exported.push(name);
    }
    return "";
  });
  const tail = exported.map((name) => `  __exports.${name} = ${name};`).join("\n");
  return `${out}\n${tail}\n`;
}

export function buildAtlasMapBundle() {
  const entries = MODULES.map(({ id, file }) => {
    const body = transformModule(readFileSync(file, "utf8"));
    return `  ${JSON.stringify(id)}(__exports, __require) {\n${body}\n  }`;
  }).join(",\n");

  return `/* Bundled from assets/atlas/js/ (dom, palette, pages, frames, layout, route-grid, routes, fullscreen, map-panel, map) and assets/explainer/ (mount-maps) for file:// use. */
(() => {
  const __modules = {
${entries}
  };
  const __cache = new Map();
  function __require(id) {
    if (__cache.has(id)) return __cache.get(id);
    const fn = __modules[id];
    if (!fn) throw new Error("Unknown module: " + id);
    const exports = {};
    __cache.set(id, exports);
    fn(exports, __require);
    return exports;
  }
  const { copyText } = __require("./dom.js");
  const { createPalette } = __require("./palette.js");
  const { createMap, createFullscreen } = __require("./map.js");
  const { mountMaps, parseMapScripts } = __require("./mount-maps.js");
  const { parsePage, positionLines, NODE_KINDS } = __require("./pages.js");
  globalThis.AtlasMap = {
    copyText,
    createPalette,
    createMap,
    createFullscreen,
    mountMaps,
    parseMapScripts,
    parsePage,
    positionLines,
    NODE_KINDS,
  };
})();
`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = process.argv[2];
  if (arg?.startsWith("-")) {
    const usage = "Usage: node bundle-map.mjs [output-path]";
    if (arg === "-h" || arg === "--help") {
      console.log(usage);
      process.exit(0);
    }
    console.error(`Unknown option "${arg}". ${usage}`);
    process.exit(1);
  }
  const out = arg ? resolve(arg) : defaultOut;
  writeFileSync(out, buildAtlasMapBundle(), "utf8");
  console.log(`Wrote ${out}`);
}
