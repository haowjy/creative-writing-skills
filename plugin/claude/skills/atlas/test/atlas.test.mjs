import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { checkAtlasFile } from "../scripts/atlas-check.mjs";
import { headingId, parseAtlas } from "../scripts/parser.js";

const VALID_HTML = `<!doctype html><meta charset="utf-8">
<script type="module" src="atlas.js"></script>
<script type="text/markdown">
---
title: Architecture Guide
subtitle: v2.0
theme: auto
---

# Architecture Guide

Intro paragraph with [link](https://example.com).

## Overview

::: graph overview "System Overview" layout=LR
group core "Core Services"
  api["API Gateway\\nHTTP & WS"]:::primary file="src/api.ts:10"
  worker["Worker\\nQueue"]:::teal code="ts"
end
dash["Dashboard"]:::accent img="shot.png" opens="detail"

api -> worker : "enqueue"
worker -.-> dash : "notify"

## worker
Handles background work with retries.
- Opens: detail
- Link: https://example.com/docs

\`\`\`ts
// Fenced code inside detail — even containing :::
const marker = ":::";
export function run() { return marker; }
\`\`\`
:::

::: graph detail "Worker Detail"
step1["Fetch"]:::teal -> step2["Commit"]:::primary : "atomic"
:::

## Metrics

::: chart "Latency" height=300
{"xAxis":{"type":"category","data":["A","B"]},"yAxis":{"type":"value"},"series":[{"type":"bar","data":[12,19]}]}
:::

::: mindmap "Topics" height=320
# Root
## Branch A
- Leaf 1
:::

::: compare "Before / After"
before: before.png
after: after.png
beforeLabel: Old
afterLabel: New
:::

::: shot "Screen"
manifest: screens.json
shot: main
:::

\`\`\`mermaid
sequenceDiagram
  A->>B: ping
\`\`\`
</script>
`;

test("parseAtlas parses a multi-block HTML page with fenced code inside node details", () => {
  const doc = parseAtlas(VALID_HTML);
  assert.deepEqual(doc.errors, []);
  assert.equal(doc.hasMarkdownScript, true);
  assert.equal(doc.meta.title, "Architecture Guide");
  assert.equal(doc.meta.subtitle, "v2.0");
  assert.equal(doc.toc.length, 2);
  assert.equal(doc.graphsById.size, 2);

  const overview = doc.graphsById.get("overview");
  assert.equal(overview.layout, "LR");
  assert.equal(overview.groups.length, 1);
  assert.equal(overview.nodes.length, 3);
  assert.equal(overview.edges.length, 2);

  const worker = overview.nodes.find((n) => n.id === "worker");
  assert.equal(worker.group, "core");
  assert.equal(worker.opens, "detail");
  assert.equal(worker.href, "https://example.com/docs");
  assert.match(worker.codeSnippet, /const marker = ":::"/);
  assert.match(worker.detailMd, /```ts/);

  const types = doc.blocks.map((b) => b.type);
  assert.ok(types.includes("graph"));
  assert.ok(types.includes("chart"));
  assert.ok(types.includes("mindmap"));
  assert.ok(types.includes("compare"));
  assert.ok(types.includes("shot"));
  assert.ok(types.includes("mermaid"));
});

test("parseAtlas reports accurate line numbers for syntax, undeclared nodes, and bad JSON", () => {
  const broken = `<!doctype html>
<script type="text/markdown">
::: graph g1 "Broken"
group grp "Group A"
  a["Node A"]:::primary
  a["Dup A"]:::teal
  a -> ghost : "missing target"
  b["Node B"] in="no-such-group"
:::

::: chart "Bad JSON"
{ not valid json }
:::
</script>`;
  const doc = parseAtlas(broken);
  const messages = doc.errors.map((e) => `${e.line}:${e.message}`);
  assert.ok(messages.some((m) => m.startsWith("6:") && m.includes('Duplicate node ID "a"')));
  assert.ok(messages.some((m) => m.startsWith("7:") && m.includes('undeclared node "ghost"')));
  assert.ok(
    messages.some((m) => m.startsWith("8:") && m.includes('nonexistent group "no-such-group"')),
  );
  assert.ok(messages.some((m) => m.startsWith("4:") && m.includes('Unclosed group "grp"')));
  assert.ok(messages.some((m) => m.startsWith("12:") && m.includes("Invalid JSON in ::: chart")));
});

test("parseAtlas follows CommonMark fences and rejects nested groups and repeated details", () => {
  const src = [
    "```",
    "```js",
    "still code",
    "```",
    "",
    "::: graph g",
    'group outer "Outer"',
    'group inner "Inner"',
    "a",
    "end",
    "end",
    "## a",
    "one",
    "## a",
    "two",
    ":::",
  ].join("\n");
  const doc = parseAtlas(src);
  assert.deepEqual(
    doc.blocks.map((b) => b.type),
    ["prose", "graph"],
  );
  const messages = doc.errors.map((e) => `${e.line}:${e.message}`);
  assert.ok(messages.some((m) => m.startsWith("8:") && m.includes('Group "inner" is nested')));
  assert.ok(
    messages.some((m) => m.startsWith("14:") && m.includes('Duplicate detail section "## a"')),
  );
});

test("checkAtlasFile passes on a valid page with assets and fails closed on broken refs", () => {
  const dir = mkdtempSync(join(tmpdir(), "atlas-check-test-"));
  try {
    writeFileSync(join(dir, "shot.png"), "png");
    writeFileSync(join(dir, "before.png"), "png");
    writeFileSync(join(dir, "after.png"), "png");
    writeFileSync(
      join(dir, "screens.json"),
      JSON.stringify({
        main: {
          image: "shot.png",
          width: 800,
          height: 600,
          title: "Main",
          regions: [{ id: "r1", label: "Header", x: 10, y: 10, w: 100, h: 40 }],
        },
      }),
    );
    const validPath = join(dir, "valid.html");
    writeFileSync(validPath, VALID_HTML);

    const okRes = checkAtlasFile(validPath);
    assert.equal(okRes.ok, true, JSON.stringify(okRes.errors));
    assert.equal(okRes.summary.graphs, 2);
    assert.equal(okRes.summary.nodes, 5);

    const brokenPath = join(dir, "broken.html");
    writeFileSync(
      brokenPath,
      `<!doctype html>
<script type="text/markdown">
::: graph g1 "G"
a["A"] img="missing.png" opens="nonexistent-graph"
:::
</script>`,
    );
    const badRes = checkAtlasFile(brokenPath);
    assert.equal(badRes.ok, false);
    assert.ok(
      badRes.errors.some(
        (e) => e.line === 4 && e.message.includes("Missing image asset: missing.png"),
      ),
    );
    assert.ok(
      badRes.errors.some(
        (e) => e.line === 4 && e.message.includes('Broken Opens target "nonexistent-graph"'),
      ),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("parseAtlas parses timeline and cards directives with eras, tags, details, and metadata", () => {
  const src = `<!doctype html>
<script type="text/markdown">
::: timeline "Saga Roadmap"
- [Published] **Prologue**: Standalone opening beat
## Act I
- [Draft] **Arc 1: Start** — Main summary with *italics*.
  - First sub-beat
  - Second sub-beat
- [Planned] Plain milestone without bold prefix
:::

::: cards "Cast Roster" cols=3
### Amber (Ambertwo) [Pallet] [Published]
Protagonist awakening in a cloning tank.
- Plain bullet kept in prose
- Faction: Pallet Household
- Partner: Ditto

### Dr. Tenma Fuji [Rocket] [Draft]
Geneticist & creator.
- Faction: Team Rocket
:::
</script>`;

  const doc = parseAtlas(src);
  assert.deepEqual(doc.errors, []);

  const timeline = doc.blocks.find((b) => b.type === "timeline");
  assert.ok(timeline);
  assert.equal(timeline.title, "Saga Roadmap");
  assert.equal(timeline.groups.length, 2);
  assert.equal(timeline.groups[0].heading, "");
  assert.equal(timeline.groups[0].items.length, 1);
  assert.equal(timeline.groups[0].items[0].status, "Published");
  assert.equal(timeline.groups[0].items[0].title, "Prologue");
  assert.equal(timeline.groups[0].items[0].body, "Standalone opening beat");

  assert.equal(timeline.groups[1].heading, "Act I");
  assert.equal(timeline.groups[1].items.length, 2);
  assert.equal(timeline.groups[1].items[0].status, "Draft");
  assert.equal(timeline.groups[1].items[0].title, "Arc 1: Start");
  assert.equal(timeline.groups[1].items[0].body, "Main summary with *italics*.");
  assert.deepEqual(timeline.groups[1].items[0].details, ["First sub-beat", "Second sub-beat"]);
  assert.equal(timeline.groups[1].items[1].status, "Planned");
  assert.equal(timeline.groups[1].items[1].title, "Plain milestone without bold prefix");
  assert.equal(timeline.groups[1].items[1].body, "");

  const cards = doc.blocks.find((b) => b.type === "cards");
  assert.ok(cards);
  assert.equal(cards.title, "Cast Roster");
  assert.equal(cards.cols, 3);
  assert.equal(cards.cards.length, 2);
  assert.equal(cards.cards[0].title, "Amber (Ambertwo)");
  assert.deepEqual(cards.cards[0].tags, ["Pallet", "Published"]);
  assert.match(cards.cards[0].markdown, /- Plain bullet kept in prose/);
  assert.deepEqual(cards.cards[0].meta, [
    { key: "Faction", value: "Pallet Household" },
    { key: "Partner", value: "Ditto" },
  ]);
  assert.equal(cards.cards[1].title, "Dr. Tenma Fuji");
  assert.deepEqual(cards.cards[1].tags, ["Rocket", "Draft"]);
  assert.deepEqual(cards.cards[1].meta, [{ key: "Faction", value: "Team Rocket" }]);
});

test("parseAtlas reports line-numbered errors for empty timeline, empty cards, and invalid cols", () => {
  const broken = `<!doctype html>
<script type="text/markdown">
::: timeline "Empty"
## Just an era
:::

::: cards "Empty Grid" cols=5
No card headings here
:::
</script>`;

  const doc = parseAtlas(broken);
  const messages = doc.errors.map((e) => `${e.line}:${e.message}`);
  assert.ok(
    messages.some((m) => m.startsWith("3:") && m.includes("::: timeline requires at least one")),
  );
  assert.ok(messages.some((m) => m.startsWith("7:") && m.includes('Invalid cards cols "cols=5"')));
  assert.ok(
    messages.some((m) => m.startsWith("7:") && m.includes("::: cards requires at least one")),
  );
});

test("parseAtlas parses stats directive variants and reports error on empty stats block", () => {
  const src = `<!doctype html>
<script type="text/markdown">
::: stats "Release Impact"
- **19.6 KB** Authored page size (-72%)
- **10 / 10** — Automated tests (+2 new)
- 0 | Parse errors | clean
:::

::: stats "Empty Metrics"
Just prose without bullet items
:::
</script>`;

  const doc = parseAtlas(src);
  const statsBlocks = doc.blocks.filter((b) => b.type === "stats");
  assert.equal(statsBlocks.length, 2);

  const valid = statsBlocks[0];
  assert.equal(valid.title, "Release Impact");
  assert.equal(valid.items.length, 3);
  assert.deepEqual(
    valid.items.map(({ value, label, delta }) => ({ value, label, delta })),
    [
      { value: "19.6 KB", label: "Authored page size", delta: "-72%" },
      { value: "10 / 10", label: "Automated tests", delta: "+2 new" },
      { value: "0", label: "Parse errors", delta: "clean" },
    ],
  );

  assert.equal(doc.errors.length, 1);
  assert.equal(doc.errors[0].line, 9);
  assert.match(doc.errors[0].message, /::: stats requires at least one/);
});

test("heading IDs match between Markdown source and the HTML marked renders", () => {
  // Each pair is a heading's Markdown and the inline HTML marked@15 renders for it.
  const pairs = [
    ["Core Cast & Factions", "Core Cast &amp; Factions"],
    ["Oak's Lab", "Oak&#39;s Lab"],
    ["`meridian-cli` After the Rust Rewrite", "<code>meridian-cli</code> After the Rust Rewrite"],
    [
      "`Vec<T>` & **bold** _em_",
      "<code>Vec&lt;T&gt;</code> &amp; <strong>bold</strong> <em>em</em>",
    ],
    ['[Docs](https://x.test) "quoted"', '<a href="https://x.test">Docs</a> &quot;quoted&quot;'],
    ["Oak's Lab", "Oak&#39;s Lab"],
    ["Pinned {#pinned}", "Pinned {#pinned}"],
  ];
  const mdSeen = new Map();
  const htmlSeen = new Map();
  const ids = pairs.map(([md, html]) => {
    const fromMd = headingId(md, mdSeen).id;
    assert.equal(headingId(html, htmlSeen, { html: true }).id, fromMd, md);
    return fromMd;
  });
  assert.deepEqual(ids, [
    "core-cast-factions",
    "oak-s-lab",
    "meridian-cli-after-the-rust-rewrite",
    "vec-t-bold-em",
    "docs-quoted",
    "oak-s-lab-2",
    "pinned",
  ]);

  const doc = parseAtlas("# Title\n\n## Core Cast & Factions\n\n### Oak's Lab {#lab}\n");
  assert.deepEqual(
    doc.toc.map((t) => [t.id, t.text]),
    [
      ["core-cast-factions", "Core Cast & Factions"],
      ["lab", "Oak's Lab"],
    ],
  );
  // The runtime renderer must use the same rule, not a copy of it.
  const sidebar = readFileSync(
    new URL("../../../runtime/atlas/sidebar.js", import.meta.url),
    "utf8",
  );
  assert.match(
    sidebar,
    /import \{ headingId \} from "\.\.\/\.\.\/skills\/atlas\/scripts\/parser\.js"/,
  );
  assert.match(sidebar, /headingId\(.*slugSeen, \{ html: true \}\)/);
});

const DEFINE_ONCE = `<!doctype html>
<script type="text/markdown">
---
title: Cast
focus: cast-map
source: https://github.com/org/repo/blob/abc123/
---
Start with [Amber](#amber), then [the lab](#oak-s-lab).

## Core Cast & Factions

::: cards cast "Cast Roster"
### Amber (Ambertwo) {#amber .primary} [Pallet] [Published]
Protagonist awakening in a cloning tank.
- Faction: Pallet Household
- File: \`story/amber.md:3\`
- Link: https://example.com/amber
- Opens: cast-map

### Dr. Tenma Fuji [Rocket]
Geneticist.
:::

### Oak's Lab

::: graph cast-map "Cast Map" layout=LR
group pallet "Pallet Household" : amber oak
oak["Professor Oak"]:::teal
fuji -> amber : "cloned"
dr-tenma-fuji
## oak
Mentor and former champion.
- File: story/oak.md
- Link: https://example.com/oak
- Opens: cast
- Era: Kanto
:::

::: timeline "Saga"
- [Published] **Arc 00: The Perfect Family** {#arc00} — Lab escape.
  - Chapters: 1-17
  - Opens: cast-map
- [Draft] @amber
:::
</script>`;

test("an item defined once in cards is reused by graph, timeline, and prose links", () => {
  const doc = parseAtlas(DEFINE_ONCE.replace("fuji -> amber", "dr-tenma-fuji -> amber"));
  assert.deepEqual(doc.errors, []);
  assert.equal(doc.meta.focus, "cast-map");
  assert.equal(doc.meta.source, "https://github.com/org/repo/blob/abc123/");

  const amber = doc.items.get("amber");
  assert.equal(amber.title, "Amber (Ambertwo)");
  assert.equal(amber.kind, "primary");
  assert.deepEqual(amber.tags, ["Pallet", "Published"]);
  assert.equal(amber.md, "Protagonist awakening in a cloning tank.");
  assert.deepEqual(amber.meta, [{ key: "Faction", value: "Pallet Household" }]);
  assert.equal(amber.definedIn, "cast");
  assert.deepEqual(amber.appearsIn, ["cast", "cast-map", "saga"]);
  // A card without {#id} gets a derived ID the graph can reference.
  assert.deepEqual(doc.items.get("dr-tenma-fuji").appearsIn, ["cast", "cast-map"]);

  const arc = doc.items.get("arc00");
  assert.equal(arc.title, "Arc 00: The Perfect Family");
  assert.equal(arc.subtitle, "Lab escape.");
  assert.deepEqual(arc.tags, ["Published"]);
  assert.deepEqual(arc.meta, [{ key: "Chapters", value: "1-17" }]);
  assert.equal(arc.opens, "cast-map");

  assert.deepEqual(
    doc.views.map((v) => [v.id, v.type, v.itemIds]),
    [
      ["cast", "cards", ["amber", "dr-tenma-fuji"]],
      ["cast-map", "graph", ["oak", "dr-tenma-fuji", "amber"]],
      ["saga", "timeline", ["arc00", "amber"]],
    ],
  );
  assert.equal(doc.viewsById.get("cast-map").block, doc.graphsById.get("cast-map"));

  const graph = doc.graphsById.get("cast-map");
  const amberNode = graph.nodes.find((n) => n.id === "amber");
  assert.equal(amberNode.title, "Amber (Ambertwo)");
  assert.equal(amberNode.kind, "primary");
  assert.equal(amberNode.group, "pallet");
  assert.equal(amberNode.file, "story/amber.md:3");
  assert.deepEqual(doc.viewsById.get("cast-map").groups, [
    { id: "pallet", label: "Pallet Household", itemIds: ["oak", "amber"] },
  ]);
  assert.deepEqual(doc.edges, [
    {
      id: "cast-map-e1",
      source: "dr-tenma-fuji",
      target: "amber",
      style: "solid",
      label: "cloned",
      view: "cast-map",
      line: 29,
    },
  ]);

  const timeline = doc.viewsById.get("saga").block;
  const ref = timeline.groups[0].items[1];
  assert.deepEqual(
    [ref.id, ref.status, ref.title, ref.body],
    ["amber", "Draft", "Amber (Ambertwo)", "Protagonist awakening in a cloning tank."],
  );
  assert.deepEqual(timeline.groups[0].items[0].details, ["Chapters: 1-17"]);

  const [section] = doc.outline;
  assert.equal(section.id, "core-cast-factions");
  assert.deepEqual(
    section.children.map((c) => [c.type, c.id]),
    [
      ["view", "cast"],
      ["heading", "oak-s-lab"],
    ],
  );
  assert.deepEqual(
    section.children[1].children.map((c) => [c.viewType, c.id]),
    [
      ["graph", "cast-map"],
      ["timeline", "saga"],
    ],
  );

  assert.deepEqual(
    doc.links.map((l) => [l.kind, l.target, l.sourceView ?? null]),
    [
      ["anchor", "amber", null],
      ["anchor", "oak-s-lab", null],
      ["opens", "cast-map", "cast"],
      ["opens", "cast", "cast-map"],
      ["opens", "cast-map", "saga"],
      ["ref", "amber", "saga"],
      ["focus", "cast-map", null],
    ],
  );
});

test("reserved File, Link, and Opens fields read the same in cards and graph details", () => {
  const doc = parseAtlas(DEFINE_ONCE.replace("fuji -> amber", "dr-tenma-fuji -> amber"));
  const card = doc.viewsById.get("cast").block.cards[0];
  assert.deepEqual(
    [card.file, card.link, card.opens],
    ["story/amber.md:3", "https://example.com/amber", "cast-map"],
  );
  assert.deepEqual(card.meta, [{ key: "Faction", value: "Pallet Household" }]);

  const oak = doc.items.get("oak");
  assert.deepEqual(
    [oak.file, oak.link, oak.opens],
    ["story/oak.md", "https://example.com/oak", "cast"],
  );
  assert.equal(oak.md, "Mentor and former champion.");
  assert.deepEqual(oak.meta, [{ key: "Era", value: "Kanto" }]);
  const oakNode = doc.graphsById.get("cast-map").nodes.find((n) => n.id === "oak");
  assert.deepEqual(
    [oakNode.file, oakNode.href, oakNode.opens],
    ["story/oak.md", "https://example.com/oak", "cast"],
  );
});

test("checkAtlasFile fails closed on duplicate IDs and broken references with suggestions", () => {
  const dir = mkdtempSync(join(tmpdir(), "atlas-refs-test-"));
  try {
    const okPath = join(dir, "ok.html");
    writeFileSync(okPath, DEFINE_ONCE.replace("fuji -> amber", "dr-tenma-fuji -> amber"));
    const okRes = checkAtlasFile(okPath);
    assert.equal(okRes.ok, true, JSON.stringify(okRes.errors));

    const badPath = join(dir, "bad.html");
    writeFileSync(
      badPath,
      DEFINE_ONCE.replace("[Amber](#amber)", "[Amber](#ambr)")
        .replace("- Opens: cast-map\n\n###", "- Opens: cast-mapp\n\n###")
        .replace("- [Draft] @amber", "- [Draft] @ambre")
        .replace("Geneticist.", "Geneticist.\n\n### Twin {#amber}\nDuplicate.")
        .replace('::: timeline "Saga"', '::: timeline cast "Saga"'),
    );
    const messages = checkAtlasFile(badPath).errors.map((e) => `${e.line}:${e.message}`);
    const expect = (line, text) =>
      assert.ok(
        messages.some((m) => m.startsWith(`${line}:`) && m.includes(text)),
        `${line}: ${text}\n${messages.join("\n")}`,
      );
    expect(8, 'Broken link "#ambr"');
    expect(8, 'did you mean "amber"?');
    expect(18, 'Broken Opens target "cast-mapp" on "amber"');
    expect(18, 'did you mean "cast-map"?');
    expect(23, 'Duplicate item ID "amber" (first defined on line 13)');
    expect(32, 'Edge references undeclared node "fuji" in graph "cast-map"');
    expect(42, 'Duplicate view ID "cast" (first used on line 12)');
    expect(46, 'Broken @ reference "@ambre" in "cast"');
    expect(46, 'did you mean "amber"?');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("derived view IDs avoid heading IDs and explicit item IDs cannot collide with view IDs", () => {
  const sameTitle = parseAtlas(`<!doctype html>
<script type="text/markdown">
## Cast Roster

::: cards "Cast Roster"
### Alice
Hero.
:::
</script>`);
  assert.deepEqual(sameTitle.errors, []);
  assert.equal(sameTitle.headings[0].id, "cast-roster");
  assert.equal(sameTitle.views[0].id, "cast-roster-2");

  const collision = parseAtlas(`<!doctype html>
<script type="text/markdown">
::: cards cast "Cast"
### Cast {#cast}
Hero.
:::
</script>`);
  assert.ok(
    collision.errors.some((e) => e.message.includes('Duplicate ID "cast" conflicts with view')),
    JSON.stringify(collision.errors),
  );
});

test("parseAtlas parses parent frontmatter and checkAtlasFile fails on missing parent file", () => {
  const withDefault = parseAtlas(`<!doctype html>
<script type="text/markdown">
---
title: Subpage
parent: index.html
---
# Subpage
</script>`);
  assert.deepEqual(withDefault.errors, []);
  assert.deepEqual(withDefault.meta.parent, { href: "index.html", label: "Back" });

  const withLabel = parseAtlas(`<!doctype html>
<script type="text/markdown">
---
title: Arc 00
parent: index.html | Pokemon Amber
---
# Arc 00
</script>`);
  assert.deepEqual(withLabel.errors, []);
  assert.deepEqual(withLabel.meta.parent, { href: "index.html", label: "Pokemon Amber" });

  const dir = mkdtempSync(join(tmpdir(), "atlas-parent-test-"));
  try {
    writeFileSync(
      join(dir, "index.html"),
      '<!doctype html><script type="text/markdown">\n# Hub\n</script>',
    );
    const okSub = join(dir, "ok.html");
    writeFileSync(
      okSub,
      `<!doctype html>
<script type="text/markdown">
---
title: Subpage
parent: index.html | Hub
---
# Subpage
</script>`,
    );
    const okRes = checkAtlasFile(okSub);
    assert.equal(okRes.ok, true, JSON.stringify(okRes.errors));

    const badSub = join(dir, "bad.html");
    writeFileSync(
      badSub,
      `<!doctype html>
<script type="text/markdown">
---
title: Orphan
parent: missing.html | Hub
---
# Orphan
</script>`,
    );
    const badRes = checkAtlasFile(badSub);
    assert.equal(badRes.ok, false);
    assert.ok(
      badRes.errors.some(
        (e) => e.line === 5 && e.message.includes('Broken parent page "missing.html"'),
      ),
      JSON.stringify(badRes.errors),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("parseAtlas parses mermaid fences with optional id, title, height, frontmatter fallback, and outline/ref targeting", () => {
  const dir = mkdtempSync(join(tmpdir(), "atlas-mermaid-test-"));
  try {
    const html = `<!doctype html>
<script type="text/markdown">
---
title: Mermaid Views
focus: lifecycle
---
See [Spawn Lifecycle](#lifecycle), [Title Only](#title-only), and [Frontmatter](#fm-id).

## Flows

\`\`\`mermaid
sequenceDiagram
  A->>B: bare
\`\`\`

\`\`\`mermaid lifecycle "Spawn Lifecycle" height=480
stateDiagram-v2
  [*] --> Running
  Running --> Done
\`\`\`

~~~MERMAID "Title Only"
flowchart LR
  A --> B
~~~

\`\`\`mermaid {#fm-id}
---
config:
  title: ignored-nested
title: 'Frontmatter''s Flow'
---
sequenceDiagram
  Client->>Server: request
\`\`\`

\`\`\`\`mermaid
---
title: Frontmatter Only # trailing comment
---
graph TD
  X --> Y
\`\`\`
  %% inner triple backticks stay inside 4-backtick fence
\`\`\`\`

::: cards links "Links"
### Jump {#jump}
- Opens: lifecycle
:::
</script>`;

    const doc = parseAtlas(html);
    assert.deepEqual(doc.errors, []);

    const mermaids = doc.blocks.filter((b) => b.type === "mermaid");
    assert.equal(mermaids.length, 5);

    // 1. Bare ```mermaid backward compatibility
    assert.equal(mermaids[0].id, "mermaid-1");
    assert.equal(mermaids[0].title, "");
    assert.equal(mermaids[0].height, null);
    assert.match(mermaids[0].code, /A->>B: bare/);

    // 2. Explicit id, title, and height
    assert.equal(mermaids[1].id, "lifecycle");
    assert.equal(mermaids[1].title, "Spawn Lifecycle");
    assert.equal(mermaids[1].height, 480);
    assert.equal(doc.viewsById.get("lifecycle").type, "mermaid");
    assert.equal(doc.viewsById.get("lifecycle").title, "Spawn Lifecycle");

    // 3. Tilde fence, case-insensitive mermaid, title only -> derived id
    assert.equal(mermaids[2].id, "title-only");
    assert.equal(mermaids[2].title, "Title Only");
    assert.equal(mermaids[2].height, null);

    // 4. {#id} attribute + top-level YAML frontmatter title (ignores nested title, unescapes '')
    assert.equal(mermaids[3].id, "fm-id");
    assert.equal(mermaids[3].title, "Frontmatter's Flow");

    // 5. 4-backtick fence + frontmatter title with YAML comment -> derived id
    assert.equal(mermaids[4].id, "frontmatter-only");
    assert.equal(mermaids[4].title, "Frontmatter Only");

    // Outline includes mermaid views with titles
    const flowsSection = doc.outline.find((e) => e.id === "flows");
    assert.ok(flowsSection);
    assert.deepEqual(
      flowsSection.children
        .filter((c) => c.type === "view" && c.viewType === "mermaid")
        .map((c) => [c.id, c.title]),
      [
        ["mermaid-1", ""],
        ["lifecycle", "Spawn Lifecycle"],
        ["title-only", "Title Only"],
        ["fm-id", "Frontmatter's Flow"],
        ["frontmatter-only", "Frontmatter Only"],
      ],
    );

    // #id, Opens:, and focus: targeting pass checkAtlasFile
    const filePath = join(dir, "mermaid.html");
    writeFileSync(filePath, html);
    const res = checkAtlasFile(filePath);
    assert.equal(res.ok, true, JSON.stringify(res.errors));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("parseAtlas reports errors for invalid mermaid height, duplicate view ID, empty block, and unclosed fence", () => {
  const broken = `<!doctype html>
<script type="text/markdown">
\`\`\`mermaid dup "First" height=100
sequenceDiagram
  A->>B: ok
\`\`\`

\`\`\`mermaid dup "Second"
sequenceDiagram
  A->>B: dup
\`\`\`

\`\`\`mermaid empty-one "Empty"
\`\`\`

\`\`\`mermaid unclosed "Unclosed"
flowchart LR
  A --> B
</script>`;

  const doc = parseAtlas(broken);
  const messages = doc.errors.map((e) => `${e.line}:${e.message}`);
  assert.ok(
    messages.some((m) => m.startsWith("3:") && m.includes('Invalid mermaid height "height=100"')),
    messages.join("\n"),
  );
  assert.ok(
    messages.some((m) => m.startsWith("8:") && m.includes('Duplicate view ID "dup"')),
    messages.join("\n"),
  );
  assert.ok(
    messages.some((m) => m.startsWith("14:") && m.includes("Empty mermaid block")),
    messages.join("\n"),
  );
  assert.ok(
    messages.some((m) => m.startsWith("16:") && m.includes("Unclosed ```mermaid code block")),
    messages.join("\n"),
  );
  assert.equal(doc.viewsById.get("unclosed")?.title, "Unclosed");
});

// The eval pages live in a session work directory, so this runs only when it is named:
// ATLAS_EVAL_DIR=<work>/eval node --test skills/atlas/test/*.test.mjs
const EVAL_DIR = process.env.ATLAS_EVAL_DIR;
test("existing eval pages still parse and pass atlas-check", {
  skip: !EVAL_DIR && "set ATLAS_EVAL_DIR to the eval pages directory",
}, () => {
  const pages = ["pokemon-amber", "meridian-flow-collab", "meridian-cli-rust", "showcase"];
  for (const page of pages) {
    const file = join(EVAL_DIR, page, "index.html");
    assert.ok(existsSync(file), `${file} is missing`);
    const res = checkAtlasFile(file);
    assert.deepEqual(res.errors, [], page);
    assert.ok(parseAtlas(readFileSync(file, "utf8")).views.length > 0, page);
  }
  assert.ok(readdirSync(EVAL_DIR).length >= pages.length);
});
