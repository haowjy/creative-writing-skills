import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { initExplainer, refreshAssets, TEMPLATES } from "../scripts/init-explainer.mjs";

const script = fileURLToPath(new URL("../scripts/init-explainer.mjs", import.meta.url));
const assets = new URL("../assets/", import.meta.url);
const runtime = [
  ["atlas/vendor/react-18.3.1.production.min.js", "react.min.js"],
  ["atlas/vendor/react-dom-18.3.1.production.min.js", "react-dom.min.js"],
  ["atlas/js/jsx-runtime.js", "jsx-runtime.js"],
  ["atlas/vendor/xyflow-react-12.12.0.umd.js", "xyflow.min.js"],
  ["atlas/vendor/xyflow-react-12.12.0-base.css", "xyflow-base.css"],
  ["atlas/styles/map.css", "atlas-map.css"],
  ["atlas/vendor/elk-0.10.0.bundled.js", "elk.bundled.js"],
  ["explainer/atlas-map.js", "atlas-map.js"],
];
const optional = [
  ["atlas/vendor/marked.min.js", "marked.min.js"],
  ["explainer/explainer-base.css", "explainer-base.css"],
  ["explainer/explainer-base.js", "explainer-base.js"],
  ["explainer/explainer-docs.css", "explainer-docs.css"],
  ["explainer/explainer-docs.js", "explainer-docs.js"],
  ["explainer/explainer-shell.css", "explainer-shell.css"],
  ["explainer/explainer-shell.js", "explainer-shell.js"],
  ["explainer/explainer-media.css", "explainer-media.css"],
  ["explainer/explainer-media.js", "explainer-media.js"],
];
const starterFiles = ["index.html", "style.css", "data.js"];

function temporaryDirectory(t) {
  const dir = mkdtempSync(join(tmpdir(), "atlas-explainer-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("each starter copies its author files and offline runtime", (t) => {
  const root = temporaryDirectory(t);
  const names = ["editorial", "tabbed", "canvas", "scrolly", "doc", "multidoc", "catch-up"];
  assert.deepEqual(Object.keys(TEMPLATES), names);
  const listed = spawnSync(process.execPath, [script, "--list"], { encoding: "utf8" });
  assert.equal(listed.status, 0, listed.stderr);
  assert.deepEqual(
    listed.stdout
      .trim()
      .split("\n")
      .map((line) => line.split(/\s+/)[0]),
    names,
  );

  for (const template of names) {
    const dir = join(root, template);
    initExplainer(dir, { template });
    const source = new URL(`../assets/templates/${template}/`, import.meta.url);
    for (const name of starterFiles) {
      const templateFile = new URL(name, source);
      if (name === "data.js" && !existsSync(templateFile)) continue;
      assert.deepEqual(readFileSync(join(dir, name)), readFileSync(templateFile));
    }
    for (const [from, to] of runtime) {
      assert.deepEqual(readFileSync(join(dir, "assets", to)), readFileSync(new URL(from, assets)));
    }

    const html = readFileSync(join(dir, "index.html"), "utf8");
    for (const [from, to] of optional) {
      const target = join(dir, "assets", to);
      if (html.includes(to)) {
        assert.deepEqual(readFileSync(target), readFileSync(new URL(from, assets)));
      } else {
        assert.ok(!existsSync(target), `unexpected optional asset ${to} in ${template}`);
      }
    }
  }
});

test("scaffolding defaults to editorial and preserves existing edits unless forced", (t) => {
  const dir = temporaryDirectory(t);
  const run = (...args) =>
    spawnSync(process.execPath, [script, ...args, dir], { encoding: "utf8" });
  const index = join(dir, "index.html");
  const starter = readFileSync(
    new URL("../assets/templates/editorial/index.html", import.meta.url),
    "utf8",
  );

  const unknown = run("--template", "../editorial");
  assert.notEqual(unknown.status, 0);
  assert.match(unknown.stderr, /Unknown template/);
  assert.ok(!existsSync(index));

  const copied = run();
  assert.equal(copied.status, 0, copied.stderr);
  assert.equal(readFileSync(index, "utf8"), starter);

  writeFileSync(index, "<h1>My explainer</h1>");
  const refused = run("--template", "tabbed");
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /already has/);
  assert.equal(readFileSync(index, "utf8"), "<h1>My explainer</h1>");

  const forced = run("--force");
  assert.equal(forced.status, 0, forced.stderr);
  assert.equal(readFileSync(index, "utf8"), starter);
});

test("refresh replaces only vendored runtime files and follows the page's optional references", (t) => {
  const dir = temporaryDirectory(t);
  initExplainer(dir);
  const edits = {
    "index.html":
      '<link rel="stylesheet" href="assets/explainer-base.css" /><script src="assets/marked.min.js"></script><script src="assets/explainer-base.js"></script>',
    "style.css": "/* My theme */",
    "data.js": "/* My content */",
    "assets/my-media.txt": "My evidence",
  };
  for (const [name, content] of Object.entries(edits)) writeFileSync(join(dir, name), content);
  for (const [, name] of runtime) writeFileSync(join(dir, "assets", name), "stale");
  refreshAssets(dir);

  for (const [name, content] of Object.entries(edits)) {
    assert.equal(readFileSync(join(dir, name), "utf8"), content);
  }
  const expected = [
    ...runtime,
    ["atlas/vendor/marked.min.js", "marked.min.js"],
    ["explainer/explainer-base.css", "explainer-base.css"],
    ["explainer/explainer-base.js", "explainer-base.js"],
  ];
  for (const [from, to] of expected) {
    assert.deepEqual(readFileSync(join(dir, "assets", to)), readFileSync(new URL(from, assets)));
  }
  assert.ok(!existsSync(join(dir, "assets/explainer-docs.js")));
});
