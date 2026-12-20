# Durable Markdown Atlas

An atlas is a set of Markdown pages, one Mermaid diagram each, that a reader
explores from the top down: an overview, then a page for each part that has
parts of its own. The diagrams are what the reader looks at; the words are
detail one click away. Each page reads on its own on GitHub or in an editor, so
the pages are the one source, and people or agents edit them like any other doc.
The engine in `assets/atlas/` draws them and checks them.

For software-specific atlas config (`arrows.imports`, `Paths`, `services`,
`coverage`, `dependencies`, state machines from source), also open
`resources/codebase.md`.

## Build and Serve It

Copy `assets/atlas/` into the project (e.g. `tools/atlas/`), unchanged. Then
write an `atlas.config.mjs` (`<config>` below) beside a folder of pages, starting
from `assets/atlas/example/atlas.config.mjs` and its `architecture/` folder. The
config names the pages directory, maps the viewer's colors to the project's own
tokens, and turns on checks; drop the example's checks (`services`, `coverage`,
`imports`, `arrows`, `screens`, `dependencies`) until the project has what they read.
`assets/atlas/README.md` holds the page format (box sections, items, frames,
positions), the config keys and the check rules.

Fix the engine in the `/creative-writing-skills:atlas` skill, never in the project's copy, and copy it
again in the same change that upgrades the skill. If the project installs this
skill at `.mars/skills/atlas/`, `tools/atlas/check.mjs` compares the two and
fails until they match.

Serve it (`node tools/atlas/serve.mjs <config>`) and inspect every page in a
browser at desktop and phone width: check for colliding labels, diagrams you
can't take in at a glance, or boxes whose role doesn't read without the details
panel. Run `node tools/atlas/check.mjs <config>` and fix pages until it passes.

## Draw Each Page

- **One diagram the reader can follow.** Draw the relationships the reader follows,
  not every link that exists: a diagram with every acquaintance or link on it is
  unreadable. Arrows tangle a page sooner than boxes do; when one gets hard to
  follow (often somewhere past a dozen boxes), move part of it to a child page
  that a box `Opens`, or frame boxes that belong together.
- **A name and a one-line role on every box**, in the reader's words, so the
  diagram reads without the details panel.
- **Frame boxes that share a real boundary or belong to one collection** with a
  labeled Mermaid `subgraph`. Its members lay out as a block with unrelated
  boxes kept outside. A frame is not a clickable box and needs no section. Use
  frames to show structure, never as decoration.
- **Let ELK lay the page out; save positions only where it tangles.** Layout
  follows the `flowchart LR|RL|TD|TB|BT` header. A page whose main path loops
  back, or that reads wrong, gets saved positions: drag boxes in the viewer and
  press "Save layout" in the legend, or write `%% at <box id> <x> <y>` lines
  yourself (`node tools/atlas/layout.mjs <config> <page>` prints ELK's as a
  start) and rerun the check. Put what flows in on one side, what flows out on
  the other, and the box everything meets in the middle, so the arrows are short.
- **Arrows say what flows or binds**, in a few words ("claims the run", "owes a
  debt to"). Where a page has a main path (a request, a process, a plot line),
  number its arrows in order; the rest are side paths.
- **A part with parts of its own opens its own page.** The pages directory's
  `README.md` lists only the top-level pages, under `## The pages`; anything else is reached by clicking
  the box that holds it, so no part gets a section of the index to itself.
  When a split folds several arrows into one arrow to the box that stands for
  the group, that box's section keeps what each folded arrow said. A box that
  points at a page living elsewhere in the tree uses `See`, not `Opens`:
  `Opens` makes that page a child of this one in the sidebar and breadcrumb.
- **A level page may begin with `- View: <kind>`** before its Mermaid block; the
  viewer shows that descriptive value beside the page title.
- **A box's section** starts with one sentence, which the details panel shows; the rest
  of the section and of the page is the depth, for whoever opens it. A box that
  opens a child page is drawn as a stacked card; do not add a glyph to its
  Mermaid label.
- **Images:** Reference a shot or region (`- Shot: <shot>` or
  `- Shot: <shot>/<region>`) from the config's `screens` manifest
  (`resources/media.md`). The viewer shows the cropped region in context and
  opens the full image with every region outlined and numbered.

## Keep It True

Change the pages in the same commit as what they describe, and say so in the
project's `AGENTS.md`, beside the check in the project's gate. The check catches
broken links, missing sections, and format errors; whether each word and arrow
is still true is yours to read.

## Converting to HTML Atlas

When migrating a `tools/atlas/` folder to the HTML Atlas (`SKILL.md`):

- Translate each Mermaid `flowchart` into a `::: graph` block (`subgraph` → `group ... end`, boxes → nodes, arrows → edges).
- Move `## <box-id>` prose and `- Paths:` into `::: cards` (`{#id .kind}`) or `## <box-id>` with `- File: path:line` and frontmatter `source:`.
- Convert child pages (`- Opens: child.md`) into either embedded child `::: graph` views (`opens="child"`) or linked subpages (`- Opens: child.html` with `parent: index.html | Hub Title`).
- Convert `- Shot: <id>` references into `::: shot` blocks pointing at `manifest: screens.json`.
- Validate all pages with `node <skill-dir>/scripts/atlas-check.mjs index.html [subpages...]`. Keep `tools/atlas/check.mjs` only if the repo still requires CI import/coverage checks (`arrows.imports`, `coverage`, `dependencies`) until those move to `atlas-check.mjs`.
