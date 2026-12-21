---
name: atlas
description: 'Load when the human wants a browsable HTML page of anything (product flow, process, story, codebase): a walkthrough, explanation, relationship map, or Markdown atlas. Not for one static Mermaid block. `resources/diagrams.md` holds diagram craft for any page.'
metadata:
  type: reference
---

# Atlas

Author a self-contained `.html` file using plain Markdown plus compact visual directives. The Atlas CDN runtime renders one unified shell: a left outline (headings, views, and layers), a right inspector for any selected item or relation (`⤢` expands any item into a full-page view), `⤢` full-screen focus on every block, and a Grid | Canvas toggle on `::: cards` that draws page relations between cards.

Default to the HTML format below for walkthroughs, explainers, visual reports, and multi-page atlases. Open `resources/markdown-atlas.md` only when a repo already has `tools/atlas/` or the user explicitly asks for plain-Markdown diagrams checked against source code in CI. Show the real thing first (diagrams, screenshots, data) before explaining it, stamp point-in-time guides with the version, date, or edition, and use only the blocks the subject needs — when a graph grows past ~12 nodes or arrows tangle, split parts into a child view (`opens="child-id"`) or subpage (`opens="subpage.html"`).

## Authoring Boilerplate

Write a single `.html` file — no JS/CSS copied beside it:

```html
<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<script type="module" src="https://cdn.jsdelivr.net/gh/haowjy/meridian-base@v0.32.1/runtime/atlas/atlas.js"></script>
<script type="text/markdown">
---
title: Page Title
subtitle: Optional scope, date, or version
theme: auto
---

# Page Title

Opening summary...
</script>
```

- `focus`: optional view ID to open the page on (see "IDs and References"); `atlas-check.mjs` fails if no view has that ID.
- `parent`: optional hub back-link on subpages (`parent: index.html` or `parent: index.html | Hub Title`); renders a `← Hub Title` breadcrumb and is checked on disk by `atlas-check.mjs`.
- `source`: optional URL prefix for source links, such as `https://github.com/org/repo/blob/<sha>/`, so `file="path:line"` can link to the code.
- `theme`: `auto` (default, follows system), `light`, or `dark`.
- **Single page vs. multi-page:** Small and medium topics fit in one `.html` file. For larger subjects (multi-arc stories, multi-module codebases, deep specs), split into a crisp `index.html` hub plus focused subpages (`arc-00.html`, `cast/fuji.html`) linked via `- Opens: <subpage>.html` on nodes, cards, or milestones and a relative `parent:` on each subpage (`parent: index.html | Hub Title` in `arc-00.html`, `parent: ../index.html | Hub Title` in `cast/fuji.html`), then validate all pages together with `atlas-check.mjs`.
- **Local dev override:** while testing unreleased runtime changes, point `<script type="module" src="...">` at your local HTTP server's `runtime/atlas/atlas.js`.
- **Opaque runtime:** do not read, copy, or override the runtime's JS or CSS when authoring a page; use only the directives here and in `resources/`.

## Directive Cheat Sheet

### Interactive Graph (`::: graph`)

````markdown
::: graph overview "System Overview" layout=TB
group core "Core Pipeline"
  ingest["Ingest\nWebhook & CLI"]:::primary file="src/ingest.ts:12"
  worker["Worker\nAsync Queue"]:::teal code="ts"
end
ui["Dashboard"]:::accent img="media/dash.png" opens="detail-view"
meta["Release Notes"]:::slate card="v2.4" href="https://example.com"

ingest -> worker : "enqueue"
worker -.-> ui : "live push"
worker ==> meta : "publish"

## worker
Processes queued jobs with exponential backoff.
- Opens: detail-view
- File: src/worker.ts:44

```ts
export async function runJob(job: Job) { return job.execute(); }
```
:::
````

- **Layout:** `layout=TB` (top-to-bottom, default) or `layout=LR` (left-to-right).
- **Groups:** `group <gid> "Label" [collapsed=true]` ... `end` (or `in="<gid>"` on a node); groups don't nest. Groups auto-expand/shrink as nodes move, drag by their header, and collapse into a pill.
- **Kinds:** `primary`, `accent`, `teal`, `amber`, `rose`, `violet`, `slate`, `neutral` (default).
- **Node presets** (combinable attributes): `img="path"`, `video="path"`, `code="lang"` (renders first fenced block from `## id`), `href="https://..."`, `file="path:line"` (repo-relative display label, not checked on disk), `card="Badge"` (badge + default-collapsed 1-line bullet preview from `## id`), `opens="child-graph-id"` (or another `.html` file; either `opens=` on the node or `- Opens:` in `## id` suffices).
- **Edges:** `a -> b : "label"` (solid), `a -.-> b : "label"` (dashed), `a ==> b : "label"` (thick accent). An endpoint is a node declared in this graph or any item defined elsewhere on the page (a card, milestone, or another graph's node), which the graph then shows with that item's title, kind, and details. Inline declarations on edges (`a["Label"]:::teal -> b["Label"]`) are also supported.
- **Group shorthand:** `group pallet "Pallet Household" : amber ditto oak` places existing nodes or page items in a group on one line, with no `end`.
- **Details:** `## <node-id>` (or `### <node-id>`) at the bottom of the graph block holds full Markdown, including fenced code blocks, `- Opens: <target>`, `- Link: <url>`, and `- File: <path>`.

### Visual Blocks

Every `::: <directive>` block closes with a bare `:::` line (directives do not nest). Open `resources/blocks.md` for the view-choice table and copyable syntax for every non-graph block. Heavy renderers load from CDN only when present on the page:

- **Chart (`::: chart "Title" height=340`):** Raw Apache ECharts `option` JSON object (bar, line, scatter, Sankey, treemap, heatmap).
- **Mind map (`::: mindmap "Title" height=380`):** Markdown `#` headings or indented `-` bullets rendered with Markmap.
- **Sequence / ER / State / Git (```` ```mermaid [id] ["Title"] [height=N] ````):** Standard Mermaid fenced code block with optional ID, title (or Mermaid YAML frontmatter `title:`), and height; renders in a pan/zoom viewport (`−`, `100%`, `+`, `Fit`) and joins the page outline.
- **Before / After (`::: compare "Title"`):** Draggable comparison slider (`before:`, `after:`, optional `beforeLabel:`, `afterLabel:`).
- **Annotated screenshot (`::: shot "Title"`):** Numbered interactive hotspots from `manifest: screens.json` (plus optional `shot: <id>`) from `scripts/capture-regions.mjs`, or inline `src:` + `region: x,y,w,h | Label | Note` lines.
- **Timeline (`::: timeline "Title"`):** Chronological roadmap with `## Era` groups, `- [Status] **Milestone** — Summary` rows, automatic status filter chips, and collapsible indented sub-bullets.
- **Cards (`::: cards "Title" [cols=2|3|4]`):** Responsive filterable card grid with `### Card Title [Tag]` headings, 3-line clamped Markdown prose (full body opens in the inspector or full-page view), `- Key: Value` footer facts, an `Open <target> ↘` button when `- Opens:` is set, and tag filter chips.
- **Stats (`::: stats ["Title"]`):** Headline KPI strip with `- **Value** Label (optional delta)` items (also accepts `- **Value** — Label` or `- Value | Label | Delta`).
- **Editorial blocks:** `::: callout Title` ... `:::` for callout boxes; `::: tabs` with `### Tab Name` sections ... `:::` for tabbed content.

## IDs and References

Define a thing once and point at it everywhere else. Shared IDs are what populate inspector relations, "appears in" links, and edges in a focused cards canvas — don't re-declare a card's label or prose inside a graph:

```markdown
::: cards cast "Cast"
### Amber {#amber .primary} [Pallet]
Cloned psychic raised in Pallet Town.
:::

::: graph relations "Relationships"
oak["Professor Oak"]:::slate
group pallet "Pallet Household" : amber oak
amber -> oak : "mentored by"
:::
```

- **Views:** a graph's first token is its ID. Other visual blocks take an explicit ID as the first bare token *before a quoted title or option* (`::: cards cast "Cast Roster"`, ```` ```mermaid lifecycle "Spawn Lifecycle" ````); always give an explicit ID to any view you target with `focus:`, `Opens:`, or `#id`, because derived IDs append `-2` if a heading already uses the same title.
- **Items:** add `{#id .kind}` to a card heading (`### Amber (Ambertwo) {#amber .primary} [Pallet]`), a timeline milestone (`- [Published] **Arc 00** {#arc00} — Lab escape`), or a shot region label (`region: 10,20,30,40 | Header {#shot-header} | Note`). Without `{#id}`, the ID is derived from the title. A labeled graph node (`oak["Professor Oak"]`) defines an item too; a bare `oak` line or edge endpoint only points at one.
- **References:** a graph edge or group member names any item; a timeline row `- @arc00` (or `- [Published] @arc00`, with no trailing text — it pulls the item's title and first paragraph automatically) repeats an item; a prose link `[Amber](#amber)` targets any item, view, or heading; `Opens:` targets a view, an item, or another `.html` file.
- **Fields:** `- Opens:`, `- File:`, and `- Link:` lines set the same fields in graph `## id` details, cards, and timeline sub-bullets; any other `- Key: Value` line is a fact row.

`atlas-check.mjs` fails on a duplicate `{#id}` or view ID and on a reference that resolves to nothing, and suggests the closest ID.

## Validate Before Delivering

Always run the fail-closed checker (`<skill-dir>` is this skill's directory):

```sh
node <skill-dir>/scripts/atlas-check.mjs page.html [more.html ...]
```

It validates `<script type="text/markdown">`, directive syntax, duplicate/undeclared graph nodes and groups, duplicate item and view IDs, `#id` links, `@id` references, `Opens:`, `focus`, and `parent` targets, relative image/video/manifest paths on disk, `::: chart` JSON, and `::: shot` manifests. Fix every reported `path:line: message` before handing the page to the reader.

Serve finished pages over HTTP (e.g. `python3 -m http.server`), not `file://`, so ES modules and `::: shot` manifests load cleanly. `atlas-check.mjs` does not validate Mermaid syntax or rendered layout — validate ```` ```mermaid ```` blocks with `/creative-writing-skills:md-validation` (see `resources/diagrams.md`).

## Upgrading or Improving an Existing Page

- **Legacy template or older HTML explainer:** rewrite into the `<script type="text/markdown">` boilerplate above, delete copied JS/CSS asset folders beside it, and keep only real media (`media/*.png`, `.mp4`, `screens.json`).
- **Older Atlas v2 page:** bump the `@v...` tag in `<script type="module" src="...">` to the version pinned in `Authoring Boilerplate` above.
- **Tighten structure:** collapse duplicated entity bios into define-once `{#id .kind}` items reused across `cards`, `graph`, and `timeline`; split dense graphs (> ~12 nodes) or overgrown single pages into child views (`opens="child-id"`) or linked subpages (`- Opens: subpage.html` + relative `parent:`).
- **Re-validate:** run `atlas-check.mjs` across every modified and linked `.html` page before delivering.

## Additional Guides

- **Non-graph block recipes & view-choice table (charts, mind maps, Mermaid, comparisons, shots, timelines, cards, stats, callouts, tabs):** `resources/blocks.md`.
- **Screenshots, regions, video & terminal clips:** `resources/media.md` (with `scripts/capture-regions.mjs`, `ffmpeg`, `vhs`, `asciinema`).
- **Software or codebase subjects:** `resources/codebase.md` (commit stamps, source paths, state machines).
- **Dense graphs, state machines, or Mermaid diagrams:** `resources/diagrams.md` (label length, crossing arrows, framing, Mermaid validation).
- **Durable repo Markdown atlas (`tools/atlas/` — only when a repo already uses it or requests CI-checked Markdown diagrams):** `resources/markdown-atlas.md`.
