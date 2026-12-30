---
name: iceberg-theory
description: |
  Load before outlining, drafting, revising, or preparing clean reads for blind reviewers (fiction, essays, docs, or READMEs): inline HTML comments on beats and load-bearing paragraphs (intent and deliberate omissions), links, `.context/` notes, `clean_read.py`, and margin comments.
metadata:
  type: reference
---

# Iceberg Theory

What the writer knows and deliberately leaves off the page gives the page its
weight. That knowledge vanishes when the chat ends: the next session sees only
the surface text, so it spells out subtext, resolves intentional ambiguity,
cuts quiet setup as filler, or pads back in background or side-cases you cut to
stay on point.

Keep that layer in the document as **HTML comments (`<!-- ... -->`)**, backed
by relative links and `.context/` notes. A comment stays beside its beat
through every edit, where a separate file drifts out of sync. It is invisible
in rendered Markdown and strips cleanly for blind reads and publishing.
(`%% ... %%` works too where a vault uses it.)

Recording what sits beneath does not mean minimalist prose: lush, comic,
system-heavy, and omniscient pages keep their density. In nonfiction, keep
reader-needed claims, citations, and caveats on the page.

## Inline Comments

Apply the same split to **outlines, pitches, and drafts** (fiction or
nonfiction) from the first draft on: visible text holds what happens or what the
reader sees; HTML comments (`<!-- ... -->`) hold what sits underneath:

- **Outlines and pitches:** in outlines, keep visible text to terse events (or
  nonfiction points) in order, never pre-drafted prose, linking entities and KB
  pages. Name beat headings for what happens (not what they set up), and put
  Mermaid diagrams and setup/payoff lists in a separate `.context/` note so
  clean reads don't show them. In a pitch, visible text is what a reader sees.
  Put what sits underneath in an HTML comment above each act, chapter, beat, or
  pitch section: purpose, pacing style where it differs, character state in and
  out, intended reader questions, setup/payoff links, what is deliberately left
  unexplained or ambiguous and why, and confirmed vs. trial status.
- **Drafts — chapter/piece header (below the top `#` heading):** what the piece
  is for and what holds across it (including chapter-wide restraint or
  omissions), linked to its `.context/` outline, style file, and related
  notes or sources.
- **Drafts — above each beat or section:** why the beat is shaped this way —
  what job it does (plot, voice, rest, tempo, company, texture, or planting —
  never *"this shows his grief"*), anything it deliberately leaves out,
  unexplained, or ambiguous and why, and links to the outline beat, KB pages,
  saved source notes, or working notes it draws on. A run of short dialogue or
  action lines is one beat. If you can't name a job for a beat you wrote, cut
  or merge it; if outside your brief, report it.
- **Drafts — above individual paragraphs only when load-bearing:** add a comment
  above a paragraph only where that paragraph carries a non-obvious
  setup/payoff, holds an omission or ambiguity its beat comment doesn't cover,
  relies on research or canon that a later edit could easily contradict, or
  holds fragile wording that must survive later revision. Leave routine
  dialogue, action, and continuation paragraphs under their beat comment. Never
  retell lines the reader is about to read.

**Real reasons, spoilers included:** state the real reason in inline comments
and outlines — future twists and out-of-POV secrets included — and link freely
to planning or twist notes. Never hollow an inline comment out to *"keep this
wording"* when you know why. Protect agents that mustn't know by scoping what
they read (`prose` clean reads strip inline comments). Keep `TK` markers and cut
prose in inline comments at the spot they belong to.

**Writing and revising with inline comments:** speak plainly as you would to
the author, with no fixed template; never write `-->` (including Mermaid arrows)
inside an inline comment. Always say **inline comments** (`<!-- ... -->`) and
**margin comments** explicitly when writing to the author — never bare
*"comments"*. Explain the page as it stands, not what an earlier version said or
how it changed; verify factual claims against the page, and separate
author-stated intent from your own reading (write *"the author wants"* only when
they said so). Draft under beat comments linked to the outline's `#beat`
headings (or add beat comments right after an exploratory pass). On a revision,
read existing inline comments so you see what they protect, update only what you
changed, delete inline comments for cut prose, and leave the rest intact. When
you were given a clean read to revise, the inline comments are hidden: add none,
and list in your report which beats changed so the lead can update them. Inline
comments stay after acceptance on manuscript and internal files; for directly
published public files, see Publishing below.

## Link Everything

Link freely across working notes, outlines, and internal project/KB pages for
progressive disclosure so comments stay short instead of pasting backstory,
rules, or research (`prose` clean reads strip internal links for blind readers
and manuscript publishing; external citations in nonfiction prose still follow
the form's norms in `/creative-writing-skills:press`):

- **In prose:** link each entity or topic with a project page on its first
  mention using relative Markdown links. Where a page would spoil an unrevealed
  identity, link a role-based placeholder or leave it unlinked (unchosen names:
  `/creative-writing-skills:worldbuilding`). Keep external URL citations in prose (clean reads keep
  them). Never put a `.context/` link in prose outside a comment.
- **In inline comments, outlines, and notes:** link the outline beats, entities,
  setups/payoffs, sources, rules, style notes, and plans the passage
  draws on, using relative paths from the document's real path (in drafts too,
  per `/creative-writing-skills:draft-separately`). In Meridian Flow, links in inline comments track renames
  while staying out of clean reads and word counts; elsewhere, link key pages in
  the `.context/` note too.
- **Under a POV-limited brief:** link only to targets the brief lists or passed
  project files (never throwaway work-dir excerpts), name anything else in plain
  text, and don't open unpassed links in the chapter.

## Working Notes and Clean Reads

- **Working notes (`.context/<name>.md` beside the document or root):** hold
  document-scoped pre-drafting thinking — keep a chapter to its outline, plus
  one working note only when it needs diagrams, setup/payoff lists, blocking
  maps, or dropped takes (don't add per-chapter secret or summary files). Use a
  folder-wide note only for arc-wide twist maps or background too big for an
  inline comment; durable project-wide facts and vetted research go in `kb/` or
  `research/`. Set these up before drafting; skip for quick snippets or minor
  edits. For document-scoped notes, start the **first body paragraph** (below
  any leading `#` heading) with `For [Chapter N](../<doc>.md)` and give beats
  linkable `##` headings; folder-wide notes omit `For`. Update notes in place
  when beats or plans change. Never touch `*-memory.md` files — only `reader-sim`
  and `character-sim` write them (`/creative-writing-skills:story-memory`).
- **Clean reads:** `prose` strips inline comments and unwraps internal links
  while keeping external URLs (`reader-sim`, `character-sim` on drafted
  chapters/scenes, `ai-checker`, POV-limited `writer` reading neighbors or
  revising a chapter whose inline comments hold secrets the POV shouldn't know,
  and publishing); `focus` strips inline comments and keeps links (`cold-reader`).
  `critic` reads `full` to audit intent vs. execution.
  - **In Meridian Flow:** pass the document's own path in its draft and make no
    copy — `read` applies `prose` to `reader-sim` and `character-sim`
    automatically (`character-sim` may still pass `format: "full"` on its
    passed character/reference sheets); tell `cold-reader` (`focus`) or a
    POV-limited `writer` (`prose` — edits preserve hidden inline comments and
    internal links on kept or rewritten blocks) which format to use, never the
    shell or `full`.
  - **Everywhere else:** write a throwaway review or revision copy with
    `resources/clean_read.py` (fixes still go in the noted file; fold a
    POV-limited writer's revised prose back into the commented file):
    ```bash
    python3 <skill-folder>/resources/clean_read.py ch01.md -o <review-dir>/ch01.md          # prose (default)
    python3 <skill-folder>/resources/clean_read.py --mode focus ch01.md -o <review-dir>/ch01.md
    ```
- **Publishing:**
  - **Manuscripts and standalone pieces** (fiction, essays, articles whose
    internal links point to backstage `kb/` or story notes): publish from a
    `prose` clean read.
  - **Public repo docs, READMEs, and wikis** (where relative links are
    reader-facing navigation and the edited file ships directly): ship from a
    `focus` clean read (no `.context/` links) and move any lasting rationale
    into the `.context/` note beside it so it survives when the draft is
    deleted. If a file relies on tool-managed HTML markers (such as a generated
    TOC), strip author comments by hand rather than running `clean_read.py`.
  - When publishing an annotated or raw-Markdown view with inline comments
    visible, audit and strip internal author-to-agent notes (voice briefs,
    private remarks, spoilers, `.context/` links) before shipping.

## Margin Comments

Margin comments hold open threads waiting on a change or author decision. Anchor
passage-level critique findings (`critic`) and open calls (`muse`, `spark`,
`press`) by quoting a few words from one paragraph with no link. Margin comments
may state the real reason, spoilers included; on a POV-limited revision, the
lead translates spoiler-bearing margin comments into the brief rather than
having `writer` read them. Read open margin comments before revising (unless
running under a POV-limited brief); whoever fixes a thread replies and resolves
it, leaving author calls open.

- **In Meridian Flow:** use the comment tools (never edit `.comments/` raw).
- **Everywhere else:** use `resources/comment.py` (`-h` for list/reply/resolve):
  ```bash
  uv run <skill-folder>/resources/comment.py add ch01.md --quote "exact words" --body "Is he too cruel here?" --author <your-name>
  ```
