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

## Draw Each Page

- **One diagram, about ten boxes.** Draw the relationships the reader follows,
  not every link that exists: a diagram with every acquaintance or link on it is
  unreadable. What doesn't fit goes in a box's section or a child page.
- **A name and a one-line role on every box**, in the reader's words, so the
  diagram reads without the panel.
- **A labelled Mermaid `subgraph` is a frame around a real boundary or
  collection of boxes:** write `subgraph id["Label"]`, put the existing boxes
  inside, and close with `end`. The viewer lays its members out as a block,
  keeps unrelated boxes outside, and follows the members when they move. A frame
  is not a clickable box and needs no section. Use frames to clarify structure,
  never as decoration.
- **The automatic layout suits most pages; when one reads badly, place its boxes
  yourself.** Drag them in the viewer, open Legend and press "Copy box
  positions", and paste the lines into the page's Mermaid block
  (`%% at <box id> <x> <y>`). Put what flows in on one side, what flows out on
  the other, and the box everything meets in the middle, so the arrows are short.
- **Arrows say what flows or binds**, in a few words ("claims the run", "owes a
  debt to"). Where a page has a main path (a request, a process, a plot line),
  number its arrows in order; the rest are side paths.
- **A part with parts of its own opens its own page.** The `README.md` index
  lists the top-level pages side by side; anything else is reached by clicking
  the box that holds it, so no part gets a section of the index to itself.
- **A level page may begin with `- View: <kind>`** before its Mermaid block; the
  viewer shows that descriptive value beside the page title.
- **A box's section** starts with one sentence, which the panel shows; the rest
  of the section and of the page is the depth, for whoever opens it. A box that
  opens a child page is drawn as a stacked card; do not add a glyph to its
  Mermaid label.
- **Images:** Reference a shot or region (`- Shot: <shot>` or
  `- Shot: <shot>/<region>`) from the config's `screens` manifest
  (`resources/media.md`). The viewer shows the cropped region in context and
  opens the full image with every region outlined and numbered.

## Build and Serve It

Copy `assets/atlas/` into the project (e.g. `tools/atlas/`), unchanged, and
follow `assets/atlas/README.md`, which holds the full page format, config keys,
and check rules; `assets/atlas/example/` is a working toy.

Serve it (`node tools/atlas/serve.mjs <config>`) and inspect every page in a
browser at desktop and phone width: check for colliding labels, diagrams you
can't take in at a glance, or boxes whose role doesn't read without the panel.
Run `node tools/atlas/check.mjs <config>` and fix pages until it passes.

## Keep It True

Change the pages in the same commit as what they describe, and say so in the
project's `AGENTS.md`, beside the check in the project's gate. The check catches
broken links, missing sections, and format errors; whether each word and arrow
is still true is yours to read.
