---
name: atlas
description: 'Load when the human wants a browsable HTML page of anything (product flow, process, story, codebase): a walkthrough, explanation, relationship map, or Markdown atlas. Not for one static Mermaid block.'
metadata:
  type: reference
---

# Atlas

Author a self-contained `.html` file using plain Markdown plus compact visual directives. The Atlas runtime renders one unified shell: a left outline (headings, views, and layers), a right inspector for any selected item or relation (`⤢` expands any item into a full-page view), `⤢` full-screen focus on every block, and a Grid | Canvas toggle on `::: cards` that draws page relations between cards.

## Fast Path

Write a complete, working `.html` file in **one go** (for example `kb/atlas/index.html` or wherever fits the Space/repo) using the boilerplate and directives below. **Do not explore `<skill-dir>`, probe shell tools, or read `resources/` before writing the first page.** Open a file under `resources/` only when the page genuinely needs a block or workflow not covered here.

- Default to the HTML format below for walkthroughs, explainers, visual reports, story maps, and multi-page atlases (use Markdown-only diagrams only if the user explicitly asks for them).
- Show the real thing first (diagrams, cards, screenshots, data) before explaining it, stamp point-in-time guides with the version, date, or edition, and use only the blocks the subject needs — when a graph grows past ~12 nodes or arrows tangle, split parts into a child view (`opens="child-id"`) or subpage (`opens="subpage.html"`).
- **Opaque runtime:** never read, copy, or override the runtime's JS or CSS when authoring a page; use only the directives here.

## Authoring Boilerplate

Write a single `.html` file — no JS/CSS copied beside it:

```html
<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<script type="module" src="https://cdn.jsdelivr.net/gh/haowjy/meridian-base@v0.35.19/runtime/atlas/atlas.js"></script>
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

Keep the pinned CDN `<script type="module" src="...">` line even in Meridian Flow: Flow serves its own bundled atlas runtime regardless of tag, and the CDN line keeps the page working outside Flow.

- `focus`: optional view ID to open the page on (see "IDs and References"); fails validation if no view has that ID.
- `parent`: optional hub back-link on subpages (`parent: index.html` or `parent: index.html | Hub Title`); renders a `← Hub Title` breadcrumb.
- `source`: optional URL prefix for source links, such as `https://github.com/org/repo/blob/<sha>/`, so `file="path:line"` can link to the code.
- `theme`: `auto` (default, follows system), `light`, or `dark`. A page that hosts the Atlas can override it on `<html data-atlas-theme>` ([runtime README](https://github.com/haowjy/meridian-base/blob/main/runtime/atlas/README.md)).
- **Single page vs. multi-page:** Small and medium topics fit in one `.html` file. For larger subjects (multi-arc stories, multi-module codebases, deep specs), split into a crisp `index.html` hub plus focused subpages (`arc-00.html`, `cast/fuji.html`) linked via `- Opens: <subpage>.html` on nodes, cards, or milestones and a relative `parent:` on each subpage (`parent: index.html | Hub Title` in `arc-00.html`, `parent: ../index.html | Hub Title` in `cast/fuji.html`).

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
- **Kinds:** `primary`, `accent`, `teal`, `amber`, `rose`, `violet`, `slate`, `neutral` (default) pick a color. Any other word (`:::service`) draws neutral and shows as a label in the details panel.
- **Node presets** (combinable attributes): `img="path"`, `video="path"` (outside Flow only), `code="lang"` (renders first fenced block from `## id`), `href="https://..."`, `file="path:line"` (repo-relative display label, not checked on disk), `card="Badge"` (badge + default-collapsed 1-line bullet preview from `## id`), `opens="child-graph-id"` (or another `.html` file; either `opens=` on the node or `- Opens:` in `## id` suffices).
- **Edges:** `a -> b : "label"` (solid), `a -.-> b : "label"` (dashed), `a ==> b : "label"` (thick accent). An endpoint is a node declared in this graph or any item defined elsewhere on the page (a card, milestone, or another graph's node), which the graph then shows with that item's title, kind, and details. Inline declarations on edges (`a["Label"]:::teal -> b["Label"]`) are also supported.
- **Group shorthand:** `group harbor "Harbor Household" : nadia ilya tobin` places existing nodes or page items in a group on one line, with no `end`.
- **Details:** `## <node-id>` (or `### <node-id>`) at the bottom of the graph block holds full Markdown, including fenced code blocks, `- Opens: <target>`, `- Link: <url>`, and `- File: <path>`.

### Visual Blocks

Every `::: <directive>` block closes with a bare `:::` line (directives do not nest). Open `resources/blocks.md` only if you need copyable recipes beyond these summaries.

- **Cards (`::: cards [id] "Title" [cols=2|3|4]`):** Responsive filterable card grid (`cols` accepts only `2`, `3`, or `4` — omit for default) with `### Card Title {#id .kind} [Tag]` headings, 3-line clamped Markdown prose (full body opens in the inspector or full-page view), `- Key: Value` footer facts, an `Open <target> ↘` button when `- Opens:` is set, and tag filter chips.
- **Timeline (`::: timeline [id] "Title"`):** Chronological roadmap with `## Era` groups, `- [Status] **Milestone** — Summary` rows, automatic status filter chips, and collapsible indented sub-bullets.
- **Stats (`::: stats ["Title"]`):** Headline KPI strip with `- **Value** Label (optional delta)` items (also accepts `- **Value** — Label` or `- Value | Label | Delta`).
- **Chart (`::: chart "Title" height=340`):** Raw Apache ECharts `option` JSON object (bar, line, scatter, Sankey, treemap, heatmap).
- **Mind map (`::: mindmap "Title" height=380`):** Markdown `#` headings or indented `-` bullets rendered with Markmap.
- **Sequence / ER / State / Git (```` ```mermaid [id] ["Title"] [height=N] ````):** Standard Mermaid fenced code block with optional ID, title (or Mermaid YAML frontmatter `title:`), and height; renders in a pan/zoom viewport (`−`, `100%`, `+`, `Fit`) and joins the page outline.
- **Before / After (`::: compare "Title"`):** Draggable comparison slider (`before:`, `after:`, optional `beforeLabel:`, `afterLabel:`).
- **Annotated screenshot (`::: shot "Title"`):** Numbered interactive hotspots from inline `src:` + `region: x,y,w,h | Label | Note` lines.
- **Editorial blocks:** `::: callout Title` ... `:::` for callout boxes; `::: tabs` with `### Tab Name` sections ... `:::` for tabbed content.

## IDs and References

Define a thing once and point at it everywhere else. Shared IDs populate inspector relations, "appears in" links, and edges in a focused cards canvas — don't re-declare a card's label or prose inside a graph:

```markdown
::: cards cast "Cast"
### Nadia {#nadia .primary} [Harbor]
Shipwright raised in the harbor town.
:::

::: graph relations "Relationships"
tobin["Master Tobin"]:::slate
group harbor "Harbor Household" : nadia tobin
nadia -> tobin : "mentored by"
:::
```

- **Views:** a graph's first token is its ID. Other visual blocks take an explicit ID as the first bare token *before a quoted title or option* (`::: cards cast "Cast Roster"`, ```` ```mermaid lifecycle "Spawn Lifecycle" ````); give an explicit ID to any view targeted by `focus:`, `Opens:`, or `#id`, because derived IDs append `-2` if a heading already uses the same title.
- **Items:** add `{#id .kind}` to a card heading (`### Nadia {#nadia .primary} [Harbor]`), a timeline milestone (`- [Published] **Arc 00** {#arc00} — The storm`), or a shot region label (`region: 10,20,30,40 | Header {#shot-header} | Note`). Without `{#id}`, the ID is derived from the title. A labeled graph node (`tobin["Master Tobin"]`) defines an item too; a bare `tobin` line or edge endpoint only points at one.
- **References:** a graph edge or group member names any item; a timeline row `- @arc00` (or `- [Published] @arc00`, with no trailing text — it pulls the item's title and first paragraph automatically) repeats an item; a prose link `[Nadia](#nadia)` targets any item, view, or heading; `Opens:` targets a view, an item, or another `.html` file.
- **Fields:** `- Opens:`, `- File:`, and `- Link:` lines set the same fields in graph `## id` details, cards, and timeline sub-bullets; any other `- Key: Value` line is a fact row.

## Validate and Deliver

- **In Meridian Flow, rely on the automatic save check:** every `write`, `edit`, `bash` (after all writes land), and `read` of an `.html` page automatically validates the page and appends one trailing line only when something won't show:
  `page: not in the Space yet: ...; not an image: ...; blocked: ...; won't load: ...; atlas: ...`
  (up to 3 items per bucket; silent when clean). Write the page in one go, fix anything `page:` reports, and save again. The check is static and does not catch runtime errors from a page's own custom `<script>`.
- **Opening the page in Flow:** tell the writer to open the `.html` file directly in a Flow tab. Do not tell them to run a local HTTP server.
- **Space images and links in Flow:**
  - **Images that load:** a Space path relative to the page or starting with `/` naming a drawable image, in `<img>`, node `img=`, `::: compare` `before:`/`after:`, `::: shot` `src:`, and Markdown `![](…)`. Fonts may be embedded as `data:`.
  - **Doesn't load in Flow:** remote `https://` image URLs, `srcset`, `<picture><source>`, `poster`, SVG `<image>`, CSS `url()`, atlas `video=`, and `::: shot` `manifest:`.
  - **Links to Space documents:** relative paths (`.md` extension optional); a folder link needs its trailing `/`.
- **Outside Flow (local CLI with `node`):** open `resources/local-cli.md` for `atlas-check.mjs` validation and local HTTP serving.

## Upgrading or Improving an Existing Page

- **Legacy template or older HTML explainer:** rewrite into the `<script type="text/markdown">` boilerplate above, delete copied JS/CSS asset folders beside it, and keep only real media (`media/*.png`, etc.).
- **Older Atlas v2 page:** bump the `@v...` tag in `<script type="module" src="...">` to the version pinned in `Authoring Boilerplate` above.
- **Tighten structure:** collapse duplicated entity bios into define-once `{#id .kind}` items reused across `cards`, `graph`, and `timeline`; split dense graphs (> ~12 nodes) or overgrown single pages into child views (`opens="child-id"`) or linked subpages (`- Opens: subpage.html` + relative `parent:`).
- **Re-validate:** act on any `page:` line (in Flow) or follow `resources/local-cli.md` (outside Flow) before delivering.

## Additional Guides (open only when needed)

- **Local CLI validation & serving (outside Flow):** `resources/local-cli.md`.
- **Non-graph block recipes & view-choice table (charts, mind maps, Mermaid, comparisons, shots, timelines, cards, stats, callouts, tabs):** `resources/blocks.md`.
- **Screenshots, regions, video & terminal clips:** `resources/media.md`.
- **Software or codebase subjects:** `resources/codebase.md` (commit stamps, source paths, state machines).
- **Dense graphs, state machines, or Mermaid diagrams:** `resources/diagrams.md` (label length, crossing arrows, framing, Mermaid validation).
- **Durable repo Markdown atlas (`atlas.config.mjs` — only when a repo already uses it or requests CI-checked Markdown diagrams):** `resources/markdown-atlas.md`.
