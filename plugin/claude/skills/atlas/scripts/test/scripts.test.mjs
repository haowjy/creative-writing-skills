import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { parseImageSize, renderAnnotatedSvg, validateManifest } from "../annotate-image.mjs";
import { compileWalkthrough, parseWalkthroughMarkdown, resolveShots, safeJsonForScript } from "../build-walkthrough.mjs";
import { mergeManifest, parseRegionFlag, scaleRegionsToImage } from "../capture-regions.mjs";
import { buildFfmpegArgs } from "../prep-video.mjs";

const png = Buffer.from("89504e470d0a1a0a0000000d4948445200000140000000c8080200000000000000", "hex");
const jpeg = Buffer.from("ffd8ffe000064a464946ffc2000b0800c8014001011100ffd9", "hex");
const region = { id: "save", label: "Save", x: 30, y: 28, w: 60, h: 24 };
const shot = { image: "screen.png", width: 320, height: 200, title: "A screen", regions: [region] };
const images = new Map([[shot.image, parseImageSize(png)]]);

test("PNG IHDR and progressive JPEG frame headers report natural dimensions", () => {
  assert.deepEqual(parseImageSize(png), { width: 320, height: 200, mime: "image/png" });
  assert.deepEqual(parseImageSize(jpeg), { width: 320, height: 200, mime: "image/jpeg" });
  assert.throws(() => parseImageSize(png.subarray(0, 20)), /invalid PNG header/);
  assert.throws(() => parseImageSize(jpeg.subarray(0, 16)), /invalid JPEG header/);
});

test("manifest validation accepts a valid shot and reports image and region errors by shot", () => {
  assert.deepEqual(validateManifest({ overview: { ...shot, regions: [{ ...region, map: "ov/entry" }] } }, images), []);
  const errors = validateManifest({
    absent: { ...shot, image: "absent.png" },
    mismatch: { ...shot, width: 640 },
    empty: { ...shot, regions: [] },
    outside: { ...shot, regions: [{ ...region, x: 290 }] },
    duplicate: { ...shot, regions: [region, { ...region, x: 120 }] },
    badSlug: { ...shot, regions: [{ ...region, id: "Bad ID", map: { view: "ov" } }] },
    malformed: { ...shot, regions: [{ ...region, label: " ", w: 1.5, arrow: [0] }] },
  }, images);
  assert.deepEqual(errors, [
    'shot "absent": image not found: absent.png',
    'shot "mismatch": image is 320x200, not 640x200',
    'shot "empty": regions must not be empty',
    'shot "outside": region "save" is outside the 320x200 image',
    'shot "duplicate": duplicate region id "save"',
    'shot "badSlug": region "Bad ID" needs a lowercase slug id (a-z, 0-9, -)',
    'shot "badSlug": region "Bad ID" map must be a "<group>/<node>" string',
    'shot "malformed": region "save" needs a non-empty label',
    'shot "malformed": region "save" needs integer x, y, w, h and positive w and h',
    'shot "malformed": region "save" arrow must be [fromX, fromY] in integer pixels',
  ]);
});

test("SVG escapes text and hrefs, points to the nearest box edge, and adds a legend on request", () => {
  const label = '<Save> & "close"';
  const annotated = { ...shot, title: label, regions: [{ ...region, label, arrow: [0, 40], color: "#144454" }] };
  const svg = renderAnnotatedSvg(annotated, '../shots/<A&B>".png', { legend: true });
  assert.match(svg, /viewBox="0 0 320 234"/);
  assert.match(svg, /href="\.\.\/shots\/&lt;A&amp;B&gt;&quot;\.png"/);
  assert.match(svg, /<title>&lt;Save&gt; &amp; &quot;close&quot;<\/title>/);
  assert.match(svg, /<rect x="30" y="28" width="60" height="24".*stroke="#144454"/);
  assert.match(svg, /<line x1="0" y1="40" x2="30" y2="40".*marker-end="url\(#tip-1\)"/);
  assert.match(svg, /<circle cx="12" cy="40" r="12"/);
  assert.match(svg, /<circle cx="12" cy="40" r="10\.56" fill="#144454"\/>/);
  assert.match(svg, />1\. &lt;Save&gt; &amp; &quot;close&quot;<\/text>/);

  const plain = renderAnnotatedSvg(shot, "data:image/png;base64,abcd");
  assert.match(plain, /viewBox="0 0 320 200"/);
  assert.match(plain, /href="data:image\/png;base64,abcd"/);
  assert.doesNotMatch(plain, /marker-end|>1\. Save<\/text>/);
});

test("region flags preserve CSS colons and attribute equals signs", () => {
  assert.deepEqual(parseRegionFlag(' save = button[data-action="save"]:first-child : Save '), {
    id: "save", selector: 'button[data-action="save"]:first-child', label: "Save",
  });
  assert.throws(() => parseRegionFlag("save=.button"), /expected id=css-selector:Label/);
  assert.throws(() => parseRegionFlag("save=:Label"), /expected id=css-selector:Label/);
});

test("capture rounds scaled endpoints, clips to the image and names skipped selectors", () => {
  const measured = [
    { id: "save", label: "Save", selector: "#save", note: "Keep", rect: { x: 4.75, y: -2, width: 15, height: 5 } },
    { id: "missing", label: "Missing", selector: ".missing", rect: null },
    { id: "hidden", label: "Hidden", selector: "[hidden]", rect: { x: 0, y: 0, width: 0, height: 0 } },
    { id: "below", label: "Below", selector: "#below", rect: { x: 0, y: 60, width: 5, height: 5 } },
  ];
  const viewport = { width: 100, height: 60, dpr: 2 };
  assert.deepEqual(scaleRegionsToImage(measured, viewport, { width: 200, height: 120 }), {
    regions: [{ id: "save", label: "Save", note: "Keep", x: 10, y: 0, w: 30, h: 6 }],
    warnings: [
      'region "missing" (.missing): no element matched',
      'region "hidden" ([hidden]): element has zero width or height',
      'region "below" (#below): element covers no screenshot pixels',
    ],
  });
  assert.deepEqual(scaleRegionsToImage(measured.slice(0, 1), viewport, { width: 100, height: 60 }).regions, [
    { id: "save", label: "Save", note: "Keep", x: 5, y: 0, w: 15, h: 3 },
  ]);
});

test("manifest merge replaces only the named shot and does not mutate the original", () => {
  const manifest = { overview: shot, detail: shot };
  const newShot = { ...shot, title: "New detail" };
  assert.deepEqual(mergeManifest(manifest, "detail", newShot), { overview: shot, detail: newShot });
  assert.deepEqual(manifest, { overview: shot, detail: shot });
  assert.deepEqual(mergeManifest(manifest, "extra", newShot), { ...manifest, extra: newShot });
});

test("ffmpeg args trim to the end time and encode a browser-ready clip", () => {
  const value = (args, flag) => args[args.indexOf(flag) + 1];
  const defaults = buildFfmpegArgs({ input: "raw.webm", output: "clip.mp4" });
  assert.equal(value(defaults, "-i"), "raw.webm");
  assert.equal(value(defaults, "-vf"), "scale='trunc(min(iw,1280)/2)*2':-2,fps=24");
  assert.equal(value(defaults, "-c:v"), "libx264");
  assert.equal(value(defaults, "-pix_fmt"), "yuv420p");
  assert.equal(value(defaults, "-movflags"), "+faststart");
  assert.equal(value(defaults, "-crf"), "28");
  assert.equal(defaults.at(-1), "clip.mp4");
  assert.ok(defaults.includes("-an"));
  assert.ok(!defaults.includes("-ss") && !defaults.includes("-t"));

  const trimmed = buildFfmpegArgs({
    input: "raw.webm", output: "clip.mp4", start: 2, end: 3.5,
    maxWidth: 801, crf: 20, fps: 30, keepAudio: true,
  });
  assert.equal(value(trimmed, "-ss"), "2");
  assert.equal(value(trimmed, "-t"), "1.5");
  assert.equal(value(trimmed, "-vf"), "scale='trunc(min(iw,801)/2)*2':-2,fps=30");
  assert.equal(value(trimmed, "-crf"), "20");
  assert.equal(value(trimmed, "-c:a"), "aac");
  assert.ok(!trimmed.includes("-an") && trimmed.includes("0:a:0?"));
});

test("script JSON preserves text without exposing script endings, comments or line separators", () => {
  const content = { text: "</ScRiPt><!-- text -->\u2028\u2029" };
  const json = safeJsonForScript(content);
  assert.doesNotMatch(json, /<|-->|\u2028|\u2029/);
  assert.equal(json, '{"text":"\\u003c/ScRiPt>\\u003c!-- text --\\u003e\\u2028\\u2029"}');
  assert.deepEqual(JSON.parse(json), content);
});

test("shot references resolve in steps, multi-media steps and evidence without editing the source", () => {
  const screens = { overview: shot };
  const source = {
    steps: [
      { shot: "overview" },
      { media: [{ type: "video", video: { src: "clip.mp4" } }, { shot: { ref: "overview", title: "Detail" } }] },
    ],
    evidence: [{ shot: "overview" }, { shot }],
  };
  assert.deepEqual(resolveShots(source, screens), {
    steps: [
      { shot },
      { media: [source.steps[1].media[0], { shot: { ...shot, title: "Detail" } }] },
    ],
    evidence: [{ shot }, { shot }],
  });
  assert.equal(source.steps[0].shot, "overview");
  assert.equal(screens.overview.title, "A screen");
  assert.throws(() => resolveShots({ steps: [{ media: [{ shot: "missing-shot" }] }] }, screens), /"missing-shot"/);
  assert.throws(() => resolveShots({ evidence: [{ shot: { ref: "absent-shot" } }] }, screens), /"absent-shot"/);
});

const walkthroughAsset = (name) => new URL(`../../assets/walkthrough/${name}`, import.meta.url);
const readWalkthrough = (name) => readFileSync(walkthroughAsset(name), "utf8");

test("compilation inlines the runtime and author content with escaped labels and navigation", () => {
  const source = {
    title: "A <guide> & you",
    brand: 'A "brand"',
    stamp: "Draft <1>",
    nav: [
      { view: "overview", label: "Start & read" },
      { view: "steps", label: "Steps", countKey: "steps" },
      { view: "decisions", label: "Decisions", count: 2 },
    ],
    inspectors: { ov: { core: { body: "</script>" } } },
  };
  const assets = {
    template: readWalkthrough("template.html"),
    shellCss: readWalkthrough("shell.css"),
    shellJs: readWalkthrough("shell.js"),
    views: '<section class="view" id="view-overview"><h1>Keep $& here</h1></section>',
    extraCss: "h1 { font-style: italic; }",
  };
  const html = compileWalkthrough(source, assets);
  assert.match(html, /^<!doctype html>[\s\S]*<\/html>\n$/i);
  assert.match(html, /<title>A &lt;guide&gt; &amp; you<\/title>/);
  assert.match(html, /class="brand-title">A &quot;brand&quot;<\/span>/);
  assert.match(html, /class="brand-meta">Draft &lt;1&gt;<\/span>/);
  assert.match(html, /data-view="overview" aria-current="page">Start &amp; read<\/button>/);
  assert.match(html, /data-view="steps">Steps <span class="nav-count" data-count="steps">/);
  assert.match(html, /data-view="decisions">Decisions <span class="nav-count">2<\/span>/);
  for (const content of [assets.views, assets.extraCss, assets.shellCss.trimEnd(), assets.shellJs.trimEnd()]) {
    assert.ok(html.includes(content));
  }
  assert.match(html, /"body":"\\u003c\/script>"/);
  assert.doesNotMatch(html, /<!-- SLOT:|<script\b[^>]*src=|<link\b[^>]*stylesheet/);
  assert.doesNotMatch(compileWalkthrough({ ...source, stamp: "" }, assets), /<span class="brand-meta"/);
});

test("compiling the example reproduces the checked-in walkthrough preview", () => {
  const directory = mkdtempSync(join(tmpdir(), "atlas-compiler-test-"));
  try {
    const out = join(directory, "index.html");
    execFileSync(process.execPath, [
      fileURLToPath(new URL("../build-walkthrough.mjs", import.meta.url)),
      "--in", fileURLToPath(walkthroughAsset("example/walkthrough.json")),
      "--out", out,
    ]);
    assert.equal(readFileSync(out, "utf8"), readWalkthrough("index.html"));
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

function compileFixture(walkthrough, views) {
  return compileWalkthrough({ title: "Map guide", brand: "Map guide", ...walkthrough }, {
    template: readWalkthrough("template.html"),
    shellCss: readWalkthrough("shell.css"),
    shellJs: readWalkthrough("shell.js"),
    views,
    root: fileURLToPath(new URL("../../assets/atlas/example/architecture/", import.meta.url)),
  });
}

function compileMapFixture(walkthrough, content) {
  return compileFixture(walkthrough, `<section class="view" id="view-overview">${content}</section>`);
}

test("zero or one nav entry leaves a scrolling page without a tab strip", () => {
  for (const nav of [undefined, [], [{ view: "overview", label: "Overview" }]]) {
    const html = compileMapFixture({ nav }, "<h1>Read this first</h1>");
    assert.doesNotMatch(html, /<nav class="topnav"|<button[^>]*class="nav-btn"/);
    assert.match(html, /<h1>Read this first<\/h1>/);
  }
});

test("inline maps compile to routed SVGs with a frame and a drill-down layer", () => {
  const html = compileMapFixture({
    maps: {
      overview: {
        title: "System Overview",
        caption: "Numbers follow the main path",
        mermaid: `flowchart LR
  a["Intake<br/><small>receives items</small>"]:::person
  subgraph core["Core"]
    b["Engine<br/><small>applies rules</small>"]:::group
  end
  a -->|"1. sends"| b
  b -.->|"receipt"| a`,
        opens: { b: "core-detail" },
      },
      "core-detail": {
        title: "Core Detail",
        mermaid: 'flowchart TD\n  c["Rules"]:::module',
      },
    },
  }, "<!-- MAP:overview -->");
  assert.doesNotMatch(html, /<!-- MAP:|flowchart LR/);
  assert.match(html, /<svg class="atlas-svg"/);
  assert.match(html, /class="frame-rect"/);
  assert.match(html, /class="frame-label"[^>]*>Core</);
  assert.match(html, /class="edge accent" d="M [^"]+" marker-end="url\(#map-arrow-step\)"/);
  assert.match(html, /class="edge dashed" d="M [^"]+"/);
  assert.match(html, /class="map-edge-pill accent"/);
  assert.match(html, /data-inspector="overview" data-node="b" data-opens="core-detail"/);
  assert.match(html, /class="box map-stack"/);
  assert.match(html, /data-map-layer="core-detail"[^>]* hidden/);
  assert.match(html, /aria-label="Map breadcrumb"[\s\S]*aria-current="page">System Overview/);
  assert.match(html, /Numbers follow the main path/);
});

test("Markdown maps include section inspectors and follow relative Opens links", () => {
  const html = compileMapFixture({
    maps: { overview: { page: "system.md" } },
    inspectors: { overview: { db: { title: "Storage override" } } },
  }, "<!-- MAP:overview -->");
  const inspectors = JSON.parse(/^const INSPECTORS = (.+);$/m.exec(html)[1]);
  assert.equal(inspectors.overview.writer.body, "The person using the service.");
  assert.match(inspectors.overview.api.body, /Its routes take a request/);
  assert.deepEqual(inspectors.overview.api.refs, ["services/api"]);
  assert.deepEqual(inspectors.overview.db, { title: "Storage override" });
  assert.equal(inspectors.api.routes.body, "One route today, `publish`.");
  assert.match(html, /data-inspector="overview" data-node="api" data-opens="api"/);
});

test("Markdown without views renders escaped prose, aligned tables, cards and an inline map", () => {
  const source = [
    "---",
    'title: "A <guide>"',
    "brand: Map guide",
    "stamp: 'Draft'",
    "---",
    "# Read this first",
    "",
    "Use **clear** and *brief* prose with `<code>`, [a link](#more) and <b>raw text</b>.",
    "Skip [unsafe](javascript:alert).",
    "",
    "## More detail",
    "- First",
    "- Second",
    "",
    "1. Start",
    "2. Finish",
    "",
    "| Left | Middle | Right |",
    "| --- | :---: | ---: |",
    "| `A|B` | Center | 3 |",
    "",
    ":::cards",
    '### Today [highlight] pill="Live & ready"',
    "What works today.",
    "### Proposed [decision]",
    "What changes next.",
    ":::",
    "",
    ':::map id=overview title="Start here" caption="First layer"',
    "```mermaid",
    "flowchart TD",
    '  entry["Entry"]:::service',
    "```",
    "opens: entry=detail",
    "",
    "## entry",
    "An inline inspector with <raw text>.",
    "- Paths: `src/intake.js`",
    "- Receipt: Sent after intake.",
    ":::",
    "",
    ":::map id=detail",
    "```mermaid",
    "flowchart LR",
    '  queue["Queue"]:::store',
    "```",
    ":::",
  ].join("\n");
  const { manifest, viewsHtml } = parseWalkthroughMarkdown(source);
  assert.deepEqual(manifest.nav, []);
  assert.deepEqual(manifest.maps.overview.opens, { entry: "detail" });
  assert.match(viewsHtml, /<!-- MAP:overview -->/);
  const html = compileFixture(manifest, viewsHtml);
  assert.doesNotMatch(html, /<nav class="topnav"|href="javascript:|<b>raw/);
  assert.match(html, /<section id="view-overview" class="view">/);
  assert.match(html, /<div class="view-header"><h1>Read this first<\/h1><p class="lead">Use <strong>clear<\/strong> and <em>brief<\/em> prose with <code>&lt;code&gt;<\/code>, <a href="#more">a link<\/a> and &lt;b&gt;raw text&lt;\/b&gt;\. Skip unsafe\./);
  assert.match(html, /<h2>More detail<\/h2>\s*<ul><li>First<\/li><li>Second<\/li><\/ul>\s*<ol><li>Start<\/li><li>Finish<\/li><\/ol>/);
  assert.match(html, /<div class="table-wrap"><table>.*<th style="text-align:center">Middle<\/th>.*<td><code>A\|B<\/code><\/td>.*<td style="text-align:right">3<\/td>/);
  assert.match(html, /class="panel highlight"><h3>Today<\/h3><p><span class="pill accent">Live &amp; ready<\/span>/);
  assert.match(html, /class="panel decision"><h3>Proposed<\/h3>/);
  assert.match(html, /data-inspector="overview" data-node="entry" data-opens="detail"/);
  const inspectors = JSON.parse(/^const INSPECTORS = (.+);$/m.exec(html)[1]);
  assert.deepEqual(inspectors.overview.entry, {
    title: "Entry",
    pill: ["blue", "service"],
    body: "An inline inspector with <raw text>.",
    refs: ["src/intake.js"],
    bullets: ["Receipt: Sent after intake."],
  });
});

test("Markdown views compile Atlas pages, step media, tabs and evidence into shared walkthrough data", () => {
  const source = `---
title: Review flow
brand: Review
screens: "screens.json"
extraCss: "review.css"
---
:::view id=overview label="Overview" count=2
# Review flow

[Open](evidence:clip)

:::tabs
::tab id=main label="Main system"
:::map id=system page=system.md
:::
::tab id=note label="Read this"
List of changes.
:::
:::

:::view id=steps label="Steps" count=steps
:::steps
::step title="Open the queue" shot=overview link=system/writer linkLabel="Writer's path"
The first line of the caption.
The second line.

::step title="Play the loop" video=loop.mp4 micro
A short repeat.

::step title="Compare the results"
Two kinds of evidence.
::media shot=overview label="Queue"
::media video=review.mp4 poster="poster frame.png" label="Review"
- 0:04.5 | Start review | Here is the first change.
- 0:08.0-0:09.0 | A second change.
- 0:12.0 | This cue ends four seconds later.
:::
:::

:::view id=evidence label="Evidence & notes" count=evidence
:::gallery
::item id=clip cat=clips tag="Video" video=review.mp4 poster="poster frame.png" pill=blue title="Review clip"
Full recording of the review.
- 0:04.5 | Review | Look at the queue.
::item cat=shots tag="Image" shot=overview title="The queue"
A captured screenshot.
::item cat=shots tag="Image" src=before.png title="Before review"
A plain image.
:::
:::`;
  const { manifest, viewsHtml, extraCss } = parseWalkthroughMarkdown(source);
  assert.equal(extraCss, "review.css");
  assert.equal(manifest.screens, "screens.json");
  assert.deepEqual(manifest.nav, [
    { view: "overview", label: "Overview", count: 2 },
    { view: "steps", label: "Steps", countKey: "steps" },
    { view: "evidence", label: "Evidence & notes", countKey: "evidence" },
  ]);
  assert.deepEqual(manifest.steps, [
    { title: "Open the queue", caption: "The first line of the caption. The second line.", type: "callout", shot: "overview",
      diagramLink: { target: "system/writer", label: "Writer's path" } },
    { title: "Play the loop", caption: "A short repeat.", type: "video", video: { src: "loop.mp4", micro: true } },
    { title: "Compare the results", caption: "Two kinds of evidence.", media: [
      { type: "callout", shot: "overview", label: "Queue" },
      { type: "video", label: "Review", video: {
        src: "review.mp4", poster: "poster frame.png",
        chapters: [{ time: 4.5, label: "Start review" }],
        captions: [
          { start: 4.5, end: 8, text: "Here is the first change." },
          { start: 8, end: 9, text: "A second change." },
          { start: 12, end: 16, text: "This cue ends four seconds later." },
        ],
      } },
    ] },
  ]);
  assert.deepEqual(manifest.evidence, [
    { id: "clip", cat: "clips", tag: "Video", pill: "blue", title: "Review clip", desc: "Full recording of the review.",
      type: "video", video: { src: "review.mp4", poster: "poster frame.png",
        chapters: [{ time: 4.5, label: "Review" }], captions: [{ start: 4.5, end: 8.5, text: "Look at the queue." }] } },
    { id: "the-queue", cat: "shots", tag: "Image", pill: "", title: "The queue", desc: "A captured screenshot.",
      type: "callout", shot: "overview" },
    { id: "before-review", cat: "shots", tag: "Image", pill: "", title: "Before review", desc: "A plain image.",
      type: "image", src: "before.png" },
  ]);
  const html = compileMapFixture(resolveShots(manifest, { overview: shot }), viewsHtml);
  assert.match(html, /data-view="evidence">Evidence &amp; notes <span class="nav-count" data-count="evidence">/);
  assert.match(html, /<div class="sm-tabs" role="tablist"/);
  assert.match(html, /<div class="sm-pane" id="sm-1-note" role="tabpanel" aria-labelledby="tab-sm-1-note" hidden><p>List of changes\.<\/p>/);
  assert.match(html, /data-inspector="system" data-node="api" data-opens="api"/);
  assert.match(html, /<button type="button" class="jump" data-open-evidence="clip">Open<\/button>/);
  assert.match(html, /<div class="stepper" id="stepper"/);
  assert.match(html, /<div class="filter-bar" id="filterBar"/);
  assert.match(html, /<div class="shot-grid" id="galleryGrid"><\/div>/);
});

test("--init defaults to Markdown and both starter formats compile through the CLI", () => {
  const directory = mkdtempSync(join(tmpdir(), "atlas-starter-test-"));
  const build = (...args) => execFileSync(process.execPath, [
    fileURLToPath(new URL("../build-walkthrough.mjs", import.meta.url)), ...args,
  ], { stdio: "pipe" });
  try {
    const json = join(directory, "legacy");
    build("--init", directory);
    const markdown = join(directory, "walkthrough.md");
    assert.ok(existsSync(markdown));
    assert.ok(!existsSync(join(directory, "walkthrough.json")));
    build("--init", json, "--json");
    assert.ok(existsSync(join(json, "walkthrough.json")));
    assert.ok(existsSync(join(json, "views.html")));
    assert.ok(!existsSync(join(json, "walkthrough.md")));
    writeFileSync(join(directory, "walkthrough.json"), "not JSON");
    writeFileSync(join(directory, "test.css"), ".lead { font-style: italic; }");
    writeFileSync(markdown, readFileSync(markdown, "utf8").replace("stamp: Draft", "stamp: Draft\nextraCss: test.css"));
    const out = join(directory, "index.html");
    for (const input of [directory, markdown, json]) {
      build("--in", input, "--out", out);
      const html = readFileSync(out, "utf8");
      assert.match(html, /<title>Topic Name: Interactive Walkthrough<\/title>/);
      assert.match(html, /const STEPS = \[\{"title":"Start here"/);
      if (input !== json) assert.match(html, /\.lead \{ font-style: italic; \}/);
    }
    assert.throws(() => build("--init", directory), /already exists/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
