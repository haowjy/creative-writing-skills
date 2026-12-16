---
name: project-setup
description: |
  One-time project setup for creative writing: interview the author about the project, writing samples, and voice, then create the project's instruction file, kb layout, and style files every writing agent reads. User-invoked; run it once when starting a project.
metadata:
  type: checkpoint
disable-model-invocation: true
---

# Project Setup

Set up a project once so every later session starts with the conventions it
needs: the project's instruction file (`AGENTS.md`, or the `CLAUDE.md` it
already keeps), a knowledge base layout, and style files when the author has
samples.

Keep whatever KB and work locations the project already uses (the KB the
project or your environment names, or the layout the author describes); for a
project starting from scratch, `/creative-writing-skills:story-memory` `resources/kb-layout.md` has a
starting layout.

## First, Load One Environment Walkthrough

Ask the author where they work, or infer it from the session, then read exactly
one of these and follow its setup and walkthrough:

- `resources/meridian-cli.md` — meridian-cli, with the package installed by `mars add`.
- `resources/claude-code.md` — Claude Code with this plugin.
- `resources/claude-desktop.md` — claude.ai, Claude Desktop, or Cowork.
- `resources/other-harnesses.md` — Codex, Cursor, OpenCode, or Grok.

Do not load the others.

## Learn About the Project

Ask about:

- What kind of project: novel, short story collection, serial?
- How far along: starting fresh, or existing chapters and worldbuilding?
- Single POV or multiple? Linear or non-linear timeline? How much worldbuilding?
- Where they keep their writing? What is the existing layout?
- May agents write accepted chapters into that location, or should agents leave finished drafts in the work directory for the author to move?

## Writing Samples and Style

Writing samples are the foundation for style analysis:

- Do they have sample chapters or scenes already written?
- Do they have writing from other projects that captures the voice they want?
- Are there published works they want to draw style inspiration from?
- Voice goals: close third, omniscient, first person? Formal, colloquial?

Collect whatever they have and save it to the KB's `samples/` (or wherever the
project keeps samples). If there is enough material, offer to analyze it with
`/creative-writing-skills:creative-writing-craft`: read the samples, identify the voice dimensions, and
write initial style files to the KB's `styles/`. Style files are the most
impactful thing to get right early; every writing agent depends on them.

If they are starting fresh, capture their voice goals in the project's
instruction file so style files can be created from the first drafts.

## Propose and Iterate

Draft the project's instruction file (`AGENTS.md`, or the `CLAUDE.md` it
already keeps) and show it to the author. Cover:

- **Project overview**: what the project is, one paragraph.
- **Author's space**: where the author keeps their writing, how it is
  organized, and whether agents may write accepted chapters there or only read
  from it (leaving finished drafts in the work directory for the author to
  move).
- **KB structure**: where the KB lives, which subdirectories it has, and what
  each is for. Load `/creative-writing-skills:story-memory`; its `resources/kb-layout.md` has the
  layers, page conventions, and a starting layout for a project that has none.
  Pick the subset this project needs: simple (short story, single POV), medium
  (novel, a few POVs), or complex (series, large world).
- **Voice and style**: which style files exist, which samples they came from,
  and which voice goals are not captured yet.
- **Conventions**: naming patterns, chapter numbering, POV tagging, spoiler
  handling, anything else project-specific.
- **Shared vocabulary**: early canonical terms, aliases, invented words, genre
  terms with project-specific meanings, and terms agents should avoid or
  distinguish.

Present the draft and let the author adjust until they are satisfied.

## Create the Files

Once approved:

1. Write or update the project's instruction file with the agreed content.
2. Create any KB directories it names that don't exist yet.
3. Create a project-wide vocab page at the KB root (`vocab.md` is a simple
   name) when the project has named concepts agents must use consistently; add
   domain vocab pages when a domain already has enough distinct terms.
4. If the project has no work directory and your runtime does not provide one
   per task, create one (for example `work/` using the starting layout in
   `/creative-writing-skills:story-memory` `resources/kb-layout.md`).
5. Save the writing samples to the KB's `samples/`.
6. If samples were provided and the author wants it, produce initial style
   files in the KB's `styles/`.

## Existing Projects

If the project already has conventions or an existing KB (local or external),
read them first and propose updates. Keep the author's layout and decisions.
