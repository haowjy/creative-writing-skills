# Standalone HTML Walkthrough

Use this mode for a single-topic, offline `file://` walkthrough, explanation, or
briefing combining step sequences, annotated images, inline video clips,
Flow-style Mermaid drill-down maps, tables, comparisons, and an evidence
gallery.

## Author One `walkthrough.md`, Compile One Offline File

Never read or hand-edit `assets/walkthrough/shell.css`, `shell.js`, or the
compiled `index.html`. Author only one clean, GitHub-readable
**`walkthrough.md`** (Markdown + lightweight directives) beside `images/`,
`videos/`, and `screens.json`, then compile it into a single self-contained
offline `file://` `index.html` (`build-walkthrough.mjs` fails closed with line
numbers on syntax or manifest errors):

```sh
# Scaffold a single-page walkthrough.md starter
node <skill-dir>/scripts/build-walkthrough.mjs --init my-explainer/

# Compile into one standalone offline HTML file
node <skill-dir>/scripts/build-walkthrough.mjs --in my-explainer/walkthrough.md --out my-explainer/index.html
```

*(For bespoke HTML layouts, `walkthrough.json` + `views.html` is also supported
via `--in walkthrough.json` or `--init --json`.)*

## `walkthrough.md` Format

1. **Frontmatter:** `title`, `brand` (required), `stamp` (version/date),
   optional `screens: screens.json` (`resources/media.md`), and optional
   `extraCss`.
2. **Flexible layout (1 view or N views):**
   - Omit `:::view` completely for a **single scrolling page** (the top bar
     omits the tab strip automatically).
   - Wrap sections in `:::view id=<id> label="<Label>" [count=steps|evidence|<n>]`
     … `:::` only when separate tabs genuinely help. Do **not** pad a subject
     into a 4-tab template.
3. **Supported Markdown subset:** headings `#`–`###` (`#` + following paragraph
   becomes the view header and lead), paragraphs, flat `- ` / `1. ` lists,
   `| Pipe | Tables |`, inline `` `code` ``, `**bold**`, `*italic*`,
   `[links](url)`, inline images `![alt](src)`, and `[Open](evidence:<id>)`
   lightbox triggers. (`####`, blockquotes, and nested lists are not supported.)
4. **Interactive directives** (close every `:::` block with a bare `:::`):
   - **`:::cards`** (or `:::compare`): `### Card title [highlight|decision] pill="Optional"`
     blocks rendered as a responsive 2-column panel grid.
   - **`:::map id=<slug> [page=<relative/atlas.md>] [title="..."] [caption="..."] [hidden]`**:
     Compiles an inline ```` ```mermaid ```` flowchart or an existing Markdown
     Atlas `.md` page (auto-populating inspectors and recursively loading
     relative `- Opens:` child pages) using `assets/atlas/js/`'s layout and
     collision-free orthogonal router, with auto-generated `.map-inspector`,
     stacked-card drill-down, breadcrumbs, and zoom/fit controls.
     - Use lowercase slug IDs (`a-z`, `0-9`, `-`).
     - Add `hidden` on a drill-down-only child `:::map id=child hidden` so it
       loads inside its parent's drill-down without also rendering standalone.
     - **Required Mermaid syntax** (every box on its own line with `:::kind`,
       every arrow with a quoted label; full box kinds & rules in
       `assets/atlas/README.md`, "The pages"):
       ```markdown
       :::map id=flow title="How it moves"
       ```mermaid
       flowchart LR
         intake["Intake<br/><small>receives items</small>"]:::person
         core["Core<br/><small>applies rules</small>"]:::group
         intake -->|"1. sends"| core
         core -.->|"optional port"| intake
       ```
       opens: core=core-detail

       ## core
       One-line summary shown in the inspector.
       - Paths: `src/core.ts`
       :::
       ```
   - **`:::tabs`** with `::tab id=<id> label="<Label>"`: tabbed maps or state
     machines (`role="tablist"`).
   - **`:::steps`**:
     ```markdown
     :::steps
     ::step title="Four places to review" shot=four-surfaces link=flow/core linkLabel="Core"
     One concise line explaining what happens here and why.

     ::step title="Micro clip" video=videos/clip.mp4 poster=videos/clip.poster.jpg micro link=flow/intake
     Short 2–10s silent clips loop muted while visible and pause off-screen.

     ::step title="Multi-media step" link=flow/core
     Combine a chaptered clip and annotated frames in one step.
       ::media video=videos/reply.mp4 poster=videos/reply.poster.jpg
         - 0:00 | Start | First caption shown while playing.
         - 0:08.5 | Result | Second caption.
       ::media shot=after-undo label="After Undo"
     :::
     ```
     - `link=<map-id>/<box-id>` (optional `linkLabel="..."`) jumps to and
       selects that box in the named map, drilling into child layers if needed.
     - String `shot=<id>` values resolve and validate straight from `screens.json`.
     - Write captions that say what changed or why it matters — never restate
       the step title or narrate interface controls.
   - **`:::gallery`** with `::item [id=<id>] cat=<cat> tag="<Tag>" [pill=<tone>] [shot=<id>|src=<path>|video=<path>] [poster=<path>] [micro] title="<Title>"` + description line(s).

## Media Behavior in the Runtime

- **Annotated images (`shot`):** Full stage width, SVG `evenodd` spotlight
  cutout mask on hover/focus/click, floating **Zoom** button (after click when
  zooming enlarges the target), and a 2-column legend grid below.
- **Inline video (`video`):** Sized to natural aspect ratio (no black
  pillarboxes). `micro` clips loop muted with no native controls (skipping
  autoplay under `prefers-reduced-motion`, click toggles play/pause); longer
  clips with `- time | Chapter | Caption` bullets get a scrubbable segmented
  timeline and offline-safe live caption strip. Every video pauses below 40%
  visibility, on step/view change, and on lightbox open/close.

## Verify Over `file://`

Deliver ready-to-open static output with its local assets (no build step for the
reader, no CDN scripts or remote fonts unless disclosed). Open the compiled
`index.html` directly via `file://` in a browser (with networking disabled when
offline use is promised):

- Check that names, claims, figures, and relationships match the source, and the
  first view makes the main point without a click.
- Check desktop (~1280px) and mobile (`375px`) widths: zero console or page
  errors, zero horizontal overflow, readable contrast in light and dark themes.
  Scroll the gallery before checking `img.complete` (`loading="lazy"`).
- Exercise every control present (including keyboard access and visible focus):
  top-bar nav (when multi-view), map node selection, stacked-card drill-down +
  breadcrumbs + zoom/pan/fit, stepping (buttons, progress track,
  `ArrowLeft`/`ArrowRight`, **All steps** toggle), callout spotlights and
  **Zoom**, `link` jumps, video playback/scrubbing, gallery filters, lightbox
  (`Esc` returns focus), and theme toggle.
- Report any checks you could not perform.
