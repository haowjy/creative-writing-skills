---
name: atlas
description: 'Load when the human wants a browsable HTML page of anything (product flow, process, story, codebase): a walkthrough, explanation, relationship map, Markdown atlas, or catch-up page of what waits on them. Not for one static Mermaid block. `resources/diagrams.md` holds diagram craft for any page.'
metadata:
  type: reference
---

# Atlas

Build visual, browsable guides for a human reader across four jobs:

- **Walkthroughs:** how something works or happens, step by step: ordered
  frames or short clips, each with one line of text saying what happens and why.
- **Explanations:** start from what the reader already knows, show the real
  thing, then explain why it works that way.
- **Relationship maps:** who or what connects to what and how: a system's
  parts, a story's characters, an organization, a family, or ideas.
- **Catch-up pages:** a living page kept current while the work runs, so the
  reader can see where things stand and answer questions at their own pace.

In a walkthrough, explanation or map, show the thing before explaining it
(annotated pictures, short clips, or diagrams with minimal words beside them),
and stamp point-in-time guides with the version, date, or edition they
describe.

## Pick the Form

Choose from what the reader needs to understand or do, not from habit: each
form below is good at something the others do badly. Paths are relative to
this skill's directory (`<skill-dir>`); run its scripts with
`node <skill-dir>/scripts/...` from the project.

The HTML forms are folders that open offline from `file://`. Copy a starter
with `scripts/init-explainer.mjs --template <name> <dir>`, then edit it
directly; `resources/walkthrough.md` covers writing and checking them.

- **editorial:** one page that leads with images: a short explanation, a
  before-and-after, a feature tour with annotated screenshots.
- **tabbed:** a map, a step-by-step walkthrough, and an evidence gallery as
  separate views, for a reader who switches between seeing the whole and
  checking the proof.
- **canvas:** the map is the page, with a **Read | Map** toggle to prose: for
  a system or a world the reader explores by clicking around.
- **scrolly:** a story told in order, with a map beside it that follows the
  reader as they scroll: a request's path, an incident's timeline, a process
  from start to end.
- **doc:** one long document with an "On this page" outline and maps placed
  in the text: a design, an RFC, a report someone reads top to bottom.
- **multidoc:** several documents with a sidebar and search: a handbook or a
  set of related guides the reader looks things up in.
- **catch-up** (`resources/catch-up.md`, optional layout patterns in
  `resources/catch-up-patterns.md`): a living page you keep current while the
  work runs, for a reader who checks in when they choose instead of watching
  the chat. Supports interactive questions the reader answers on the page,
  new-since-last-visit stamps, maps, and an optional companion history page.
  To publish one as a claude.ai artifact they answer from a phone:
  `resources/catch-up-artifact.md`.
- **Durable Markdown atlas** (`resources/markdown-atlas.md`): Markdown pages
  with one Mermaid diagram each, kept in a repo beside what they describe and
  edited as it changes, drawn and checked by an engine the project copies into
  `tools/atlas/`. A page much past a dozen or so boxes usually reads better
  split: a box that opens its own page, rather than one huge diagram.

## Guides for Any Form

- **Screenshots, callouts and clips:** `resources/media.md`, with
  `scripts/capture-regions.mjs`, `annotate-image.mjs` and `prep-video.mjs`.
- **Software or codebase subjects:** `resources/codebase.md`. Load it only for
  software: commit stamps, code links, arrows checked against imports, state
  machines from source.
- **One diagram on another page:** `resources/diagrams.md`.
- **A custom React node graph:** `resources/react-flow.md`.

## Keep a Copy Current

Every form copies files out of this skill, so they fall behind when it updates.
For an explainer, run `scripts/init-explainer.mjs --refresh-assets <dir>`: it
replaces the shared files under the explainer's `assets/` and leaves its HTML,
styles, data and media alone (`resources/walkthrough.md`). For an atlas, copy
`assets/atlas/` over the project's `tools/atlas/` again, in the same change that
upgrades the skill. If the project installs this skill at `.mars/skills/atlas/`,
`tools/atlas/check.mjs` compares the two and fails until they match.
