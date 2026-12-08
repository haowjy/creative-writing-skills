---
name: atlas
description: 'Load when the human wants a browsable HTML page, visual walkthrough, explanation, or relationship map of anything (a product flow, report, process or recipe, migration, postmortem, story world, place, or codebase): annotated images with numbered callouts, short inline videos, step sequences, drill-down diagrams, or a durable Markdown atlas. Not for a single static Mermaid block in prose. Its `resources/diagrams.md` holds diagram craft for any page.'
metadata:
  type: reference
---

# Atlas

Build visual, browsable guides for a human reader across three jobs:

- **Walkthroughs:** how something works or happens, step by step: ordered
  frames or short clips, each with one line of text saying what happens and why.
- **Explanations:** start from what the reader already knows, show the real
  thing, then explain why it works that way.
- **Relationship maps:** who or what connects to what and how: a system's
  parts, a story's characters, an organization, a family, or ideas.

Show the thing before explaining it (annotated pictures, short clips, or
diagrams with minimal words beside them), and stamp point-in-time guides with
the version, date, or edition they describe.

## Pick the Output Form

Paths below are relative to this skill's directory (`<skill-dir>`); run its
scripts with `node <skill-dir>/scripts/...` from the project.

- **Standalone HTML explainer** (`resources/walkthrough.md`): for a guide
  someone reads or shares as it stands, about a version or a moment: a
  walkthrough with screenshots or clips, a report, an explanation with a map.
  It is a folder that opens offline from `file://`. Start it by copying one of
  six starters with `scripts/init-explainer.mjs`, then edit it directly; the
  guide says which starter fits.
- **Durable Markdown atlas** (`resources/markdown-atlas.md`): for a map that
  lives in a repo beside what it describes and that people or agents keep
  editing as that changes. It is Markdown pages with one Mermaid diagram each,
  drawn and checked by an engine the project copies into `tools/atlas/`. A page
  much past a dozen or so boxes usually reads better split: a box that opens its
  own page, rather than one huge diagram.

## Guides for Either Form

- **Screenshots, callouts and clips:** `resources/media.md`, with
  `scripts/capture-regions.mjs`, `annotate-image.mjs` and `prep-video.mjs`.
- **Software or codebase subjects:** `resources/codebase.md`. Load it only for
  software: commit stamps, code links, arrows checked against imports, state
  machines from source.
- **One diagram on another page:** `resources/diagrams.md`.
- **A custom React node graph:** `resources/react-flow.md`.

## Keep a Copy Current

Both forms copy files out of this skill, so they fall behind when it updates.
For an explainer, run `scripts/init-explainer.mjs --refresh-assets <dir>`: it
replaces the shared files under the explainer's `assets/` and leaves its HTML,
styles, data and media alone (`resources/walkthrough.md`). For an atlas, copy
`assets/atlas/` over the project's `tools/atlas/` again, in the same change that
upgrades the skill. If the project installs this skill at `.mars/skills/atlas/`,
`tools/atlas/check.mjs` compares the two and fails until they match.
