# Visual Blocks

Copyable recipes for every non-graph block. Each `::: <directive>` closes with a bare `:::` line, and directives do not nest.

## Choosing the Right View

| What you are showing | Directive |
| --- | --- |
| System relationships, dataflow, drill-down architecture | `::: graph` (see `SKILL.md`) |
| Chronological roadmap, release history, saga timeline | `::: timeline` |
| Cast roster, feature matrix, component catalog | `::: cards` |
| Headline KPIs, benchmark counts, release metrics | `::: stats` |
| Topic hierarchy, taxonomy, branching outline | `::: mindmap` |
| Numeric comparison, distribution, Sankey, treemap, heatmap | `::: chart` |
| Sequence, ER, state machine, or git graph | ```` ```mermaid ```` |
| Before / after UI or image change | `::: compare` |
| Annotated screenshot with numbered hotspots | `::: shot` |
| Tabbed alternatives (languages, configs, OS) | `::: tabs` |
| Key takeaway, warning, or scope note | `::: callout` |

## Recipes

### Chart (`::: chart`)

Body must be a valid JSON object matching Apache ECharts `option`. Optional `height=<px>` (minimum 120, default 340).

```markdown
::: chart "Request Latency (ms)" height=300
{
  "tooltip": { "trigger": "axis" },
  "xAxis": { "type": "category", "data": ["p50", "p95", "p99"] },
  "yAxis": { "type": "value" },
  "series": [{ "type": "bar", "data": [18, 64, 142] }]
}
:::
```

### Mind Map (`::: mindmap`)

Standard Markdown `#` headings or indented `-` bullets. Optional `height=<px>` (minimum 160, default 380).

```markdown
::: mindmap "Festival Plan" height=340
# Summer Festival
## Stage
- Four bands
- Sound check at noon
## Food
- Twelve stalls
:::
```

### Mermaid (```` ```mermaid ````)

Use for sequence, state, ER, or git diagrams (use `::: graph` for interactive node cards and drill-down). Accepts optional `[id] ["Title"] [height=<px>]` (or `{#id}`) after `mermaid` on the fence line — `height` has a minimum of 160 px and otherwise auto-clamps inline between 220 and 460 px. When the header omits a title, a Mermaid YAML frontmatter `title:` is used for the block header and page outline. Every Mermaid diagram appears in the outline (with its title when given) and can be targeted by ID via `#id`, `focus:`, or `Opens:`.

Diagrams render in a pan/zoom viewport with drag-to-pan, `−` / `100%` / `+` / `Fit` controls, double-click to toggle Fit and 100%, and scroll-to-zoom (`Ctrl`/`Cmd` + wheel or trackpad pinch inline; plain wheel when focused).

````markdown
```mermaid request-flow "Request Sequence" height=360
sequenceDiagram
  Client->>API: POST /jobs
  API->>Queue: enqueue(jobId)
  API-->>Client: 202 Accepted
```
````

### Before / After (`::: compare`)

Relative image paths are checked on disk by `atlas-check.mjs`. `beforeLabel` and `afterLabel` are optional.

```markdown
::: compare "Layout Polish"
before: media/before.png
after: media/after.png
beforeLabel: Before
afterLabel: After
:::
```

### Annotated Screenshot (`::: shot`)

Point at a manifest from `scripts/capture-regions.mjs` (`shot:` defaults to the first key if omitted), or list inline `region: x,y,w,h | Label | Optional note` pixel boxes:

```markdown
::: shot "Map Controls"
manifest: media/screens.json
shot: main
:::
```

```markdown
::: shot "Header Actions"
src: media/header.png
region: 16,10,140,32 | Outline Toggle | Shows or hides the page outline
region: 820,10,96,32 | Theme | Cycles auto, light, and dark
:::
```

### Callout (`::: callout`)

```markdown
::: callout Scope Note
Covers the north and east branches; the south branch has not reported yet.
:::
```

### Tabs (`::: tabs`)

Each `### Tab Name` heading starts a tab; Markdown, code fences, and images work inside each tab.

````markdown
::: tabs
### npm
```sh
npm install my-pkg
```
### bun
```sh
bun add my-pkg
```
:::
````

### Timeline (`::: timeline`)

Group milestones under `## Era` headings, tag with optional `[Status]` badges (`Published`, `Draft`, `Planned`, `Blocked`, etc.), and indent sub-bullets to keep details collapsed behind a toggle.

```markdown
::: timeline "Library Move"
## This Year
- [Done] **New building** — Keys handed over in May.
- [WIP] **Moving the books** — Two floors of five are in place.
  - The children's floor opens first.

## Next
- [Planned] **Opening day** — Tours and a reading.
:::
```

Add `{#id}` after a milestone's title to link to it, and write `- @id` (or `- [Published] @id`, with no trailing text — it pulls the item's title and first paragraph automatically) to repeat an item defined elsewhere on the page. Indented `- Opens:`, `- File:`, and `- Link:` lines set those fields on the milestone.

### Cards (`::: cards`)

Optional `cols=2|3|4` pins desktop columns (defaults to responsive auto-fill). Trailing `[Tag]` tokens on `###` headings power automatic tag filter chips; `- Key: Value` lines render as bottom metadata rows.

```markdown
::: cards services "Service Catalog" cols=3
### Ingest API {#ingest .primary} [Core] [Live]
Receives webhooks and CLI uploads with signature verification.
- Owner: Platform
- Latency: p95 18 ms

### Worker Pool {#worker .teal} [Core] [Beta]
Consumes queued jobs with exponential backoff and dead-letter replay.
- Owner: Runtime
:::
```

`{#id .kind}` on a heading (`### Ingest API {#ingest .primary} [Core]`) gives the card an ID that graphs, timelines, and `[text](#ingest)` links can reference; the graph then draws it with the card's title, kind, and body. Card bodies clamp to 3 lines in the grid (click a card to read the full body in the inspector or expand it to a full page). `- Opens:`, `- File:`, and `- Link:` lines set those fields instead of becoming footer rows, and `- Opens:` renders an `Open <target> ↘` button on the card.

### Stats (`::: stats`)

Headline metric strip for scannable KPIs. Accepts `- **Value** Label (optional delta)`, `- **Value** — Label`, or `- Value | Label | Delta`.

```markdown
::: stats "March at a Glance"
- **1,240** Orders shipped (+8%)
- **97 / 100** Delivered on time (+2)
- **0** Lost parcels
:::
```
