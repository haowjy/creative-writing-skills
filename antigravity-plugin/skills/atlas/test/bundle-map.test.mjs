import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createContext, runInContext } from "node:vm";
import { parsePage } from "../assets/atlas/js/pages.js";

test("the shipped map bundle matches the generator and parses maps as a classic script", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "atlas-bundle-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const output = join(dir, "atlas-map.js");
  const script = fileURLToPath(new URL("../scripts/bundle-map.mjs", import.meta.url));
  execFileSync(process.execPath, [script, output]);
  const bundle = readFileSync(output, "utf8");
  const shipped = readFileSync(
    new URL("../assets/explainer/atlas-map.js", import.meta.url),
    "utf8",
  );
  assert.ok(bundle === shipped, "Rebuild the shipped bundle with scripts/bundle-map.mjs.");

  const context = createContext({});
  context.self = context;
  const atlas = new URL("../assets/atlas/", import.meta.url);
  for (const source of [
    "vendor/react-18.3.1.production.min.js",
    "vendor/react-dom-18.3.1.production.min.js",
    "js/jsx-runtime.js",
    "vendor/xyflow-react-12.12.0.umd.js",
  ]) {
    runInContext(readFileSync(new URL(source, atlas), "utf8"), context, { filename: source });
  }
  runInContext(bundle, context, { filename: "atlas-map.js" });
  const { createMap, parsePage: parseBundledPage, positionLines } = context.AtlasMap;
  assert.equal(typeof createMap, "function");
  assert.equal(typeof positionLines, "function");

  const source = [
    "# Request path",
    "",
    "```mermaid",
    "flowchart LR",
    'reader["Reader"]:::person',
    'intake["Intake"]:::service',
    'reader -->|"sends request"| intake',
    "```",
    "",
    "## intake",
    "Checks the request.",
    "- Opens: intake-detail",
  ].join("\n");
  const page = parsePage(source);
  assert.deepEqual(page.problems, []);
  assert.deepEqual(JSON.parse(JSON.stringify(parseBundledPage(source))), page);
});
