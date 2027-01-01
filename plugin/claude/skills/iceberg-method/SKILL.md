---
name: iceberg-method
description: |
  Load before outlining, drafting, revising, or preparing clean reads for blind reviewers (fiction, essays, docs, or READMEs): inline HTML comments on beats and load-bearing paragraphs (intent and deliberate omissions), links, `.context/` notes, `clean_read.py`, and margin comments.
metadata:
  type: method
---

# Iceberg Method

What the writer deliberately leaves off the page gives it weight, and vanishes
when the chat ends: the next session spells out subtext, resolves intentional
ambiguity, or cuts quiet setup as filler. Keep that underwater layer in the
document as **HTML comments (`<!-- ... -->`)** (`%% ... %%` in vaults that use
it), backed by links to notes and primary sources across the project and nearby
in `.context/`. It stays beside its beat through edits, stays hidden in rendered
Markdown, and strips cleanly for blind reads and publishing.

Recording what sits beneath never implies minimalism: lush, comic, system-heavy,
and omniscient pages keep their density, and nonfiction keeps reader-needed
claims, citations, and caveats on the page.

## Inline Comments

Before writing a section or beat, write its short inline comment (`<!-- ... -->`)
first so intent steers what follows. When the text pulls toward a sharper turn,
snag, or conflict, pause to work it out in an inline comment or a `.context/`
note, update what it changes earlier in the piece you're writing, and continue.
Use the same loop on outlines and prose.

Apply the split to **outlines, pitches, and drafts** (fiction or nonfiction)
from the first draft on: visible text holds what the reader sees; inline HTML
comments (`<!-- ... -->`) hold what sits underneath:

- **Outlines and pitches:** in outlines, keep visible text to terse events (or
  nonfiction points) with linkable headings named for what happens, never
  pre-drafted prose; put Mermaid diagrams and setup/payoff lists in `.context/`
  so clean reads hide them. In an inline comment above each act, chapter, beat,
  or pitch section, put purpose, pacing style where it differs, character state
  in/out, reader questions, setup/payoff links, deliberate omissions/ambiguity
  and why, and confirmed vs. trial status.
- **Drafts — chapter/piece header (below `#`):** what the piece is for, what
  holds across it (including chapter-wide omissions), any specific allusions,
  cultural/period influences, or reference works it pulls with or pushes against
  (and what it changes), and links to its `.context/` outline, style file, and
  notes or primary sources.
- **Drafts — above every beat or section:** what job it does (plot, voice, rest,
  tempo, company, texture, or planting — never *"this shows his grief"*), what
  it deliberately leaves out or keeps ambiguous and why, any specific allusion
  or cultural/literary influence the beat leans on, and links to the outline
  beat, KB pages, primary sources, or working notes. A dialogue or action run is
  one beat. If a beat has no job, cut or merge it (or report it if outside your
  brief).
- **Drafts — above individual paragraphs only when load-bearing:** non-obvious
  setup/payoff, an omission/ambiguity the beat comment doesn't cover, canon or
  research a later edit could contradict, or fragile wording. Leave routine
  paragraphs under their beat comment; never retell the prose below.

**Real reasons, spoilers included:** state real reasons (future twists and
out-of-POV secrets included) in inline comments, outlines, and margin comments;
protect blind or POV-limited agents with `prose` clean reads and scoped briefs.
Keep `TK` markers and cut passages in inline comments at their spot.

**Plain speech, no template:** write inline comments as you would to the author
with no fixed layout, and never put `-->` inside one. Always say **inline
comments** (`<!-- ... -->`) and **margin comments** explicitly to the author —
never bare *"comments"*. Draft under beat comments linked to `#beat` headings;
on revisions, read existing inline comments first, update only what changed,
delete comments for cut prose, and keep inline comments on accepted manuscripts
and internal files. Keep them while drafting public repo docs, READMEs, or
wikis too, then strip them before shipping the final file (see Publishing
below).

## Link Everything

**Cite what each passage stands on:** in nonfiction, back statements with
primary sources and real-world evidence; in fiction, back canon, character
state, customs, and allusions with the story's truth (KB pages, outlines, and
saved research). Link those sources directly inside inline comments so comments
stay short and every claim stays checkable — links inside inline comments
resolve for both the author (in supporting editors like Meridian Flow, where
they also track renames) and future agents, while staying out of clean reads and
word counts (`prose` clean reads strip internal links and keep external URLs):

- **In prose:** link each entity or topic with a project page on first mention
  via relative Markdown links. Never put `.context/` links in visible prose.
- **In inline comments, outlines, and notes:** link relied-on beats, entities,
  setups/payoffs, primary sources, rules, style notes, and plans using relative
  paths (from the file's real path, in drafts too per `/creative-writing-skills:draft-separately`),
  project-root paths, or external URLs — never OS-absolute paths.
- **Under a POV-limited brief:** link only targets the brief lists or project
  files it passes (never throwaway excerpts), name anything else in plain text,
  and never open unpassed links.

## Working Notes and Clean Reads

- **Working notes (`.context/<name>.md` beside the document or root):** hold the
  chapter outline or reference material too large for inline comments (diagrams,
  arc twist maps, dropped takes); durable facts and research go in `kb/` or
  `research/`. Set up before drafting (skip for quick snippets). Start
  document-scoped notes' **first body paragraph** (below `#`) with
  `For [Chapter N](../<doc>.md)` and give beats linkable `##` headings
  (folder-wide notes omit `For`). Update in place when beats change; never touch
  `*-memory.md` files (`/creative-writing-skills:story-memory`).
- **Clean reads:** `prose` strips inline comments and internal links while
  keeping external URLs (`reader-sim`, `character-sim` on drafted chapters,
  `ai-checker`, POV-safe `writer`, manuscript publishing); `focus` strips inline
  comments and keeps links (`cold-reader`, public docs); `critic` reads `full`.
  - **In Meridian Flow:** pass the document's own path with no copy (`read`
    applies `prose` to blind sims automatically; tell `cold-reader` `focus` and
    POV-safe `writer` `prose`, never shell or `full`).
  - **Everywhere else:** write a throwaway clean copy (keep edits in the
    original annotated file):
    `python3 <skill-folder>/resources/clean_read.py [--mode focus] ch01.md -o <review-dir>/ch01.md`.
- **Publishing:** before shipping a final file, strip inline comments with
  `clean_read.py` (`prose` for manuscripts; `--mode focus` with no `.context/`
  links for public docs, READMEs, or wikis, moving lasting rationale to
  `.context/`). Run `clean_read.py --check <file>` to confirm none remain, or
  strip author comments by hand if a file has tool-managed HTML markers such as
  a generated TOC.

## Margin Comments

Margin comments hold open threads waiting on a change or author decision. Anchor
findings (`critic`) and open calls (`muse`, `spark`, `press`) to a few link-free
words inside one paragraph. Read open margin comments before revising; whoever
fixes a thread replies and resolves it, leaving author calls open.

- **In Meridian Flow:** use the comment tools (never edit `.comments/` raw).
- **Everywhere else:** `uv run <skill-folder>/resources/comment.py add ch01.md --quote "exact words" --body "..." --author <name>` (`-h` for list/reply/resolve).
