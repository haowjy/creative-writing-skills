---
name: iceberg-theory
description: "Load before outlining, drafting, revising, or preparing clean reads for blind reviewers (fiction, essays, docs, or READMEs): inline comments on beats and load-bearing paragraphs, links, `.context/` notes, clean reads, and margin comments."
user-invocable: false
---

# Iceberg Theory

What the writer knows but leaves off the page gives the page its weight; with
AI, that knowledge vanishes with the chat unless it lives in the document via
inline comments, links, and `.context/` notes. Recording what sits beneath does
not mean minimalist prose (lush, comic, system-heavy, and omniscient pages keep
their density); in nonfiction, keep reader-needed claims, citations, and caveats
on the page.

## Inline Comments

Apply the same split to **outlines, pitches, and drafts** (fiction or
nonfiction) from the first draft on: surface text holds what happens or what the
reader reads; inline comments (`<!-- ... -->` or `%% ... %%`) hold what sits
underneath:

- **Outlines and pitches:** in outlines, keep visible text to terse events (or
  nonfiction points) in order, never pre-drafted prose, linking entities and KB
  pages. Name beat headings for what happens (not what they set up), and put
  Mermaid diagrams and setup/payoff lists in a separate `.context/` note so
  clean reads don't show them. In a pitch, visible text is what a reader sees.
  Put what sits underneath in an inline comment above each act, chapter, beat,
  or pitch section: purpose, pacing style where it differs, character state in
  and out, intended reader questions, setup/payoff links, withheld facts, and
  confirmed vs. trial status.
- **Drafts — chapter/piece header (below the top `#` heading):** what the piece
  is for and what holds across it, linked to its `.context/` outline, style
  file, and non-secret notes or sources.
- **Drafts — above each beat or section:** what the beat does (plot, voice,
  rest, tempo, company, texture, or planting — never *"this shows his grief"*).
  A run of short dialogue or action lines is one beat. If you can't name a job
  for a beat you wrote, cut or merge it; if outside your brief, report it.
- **Drafts — above individual paragraphs only when load-bearing:** add a comment
  above a paragraph only where that paragraph carries a non-obvious
  setup/payoff, relies on research or canon that a later edit could easily
  contradict, or holds fragile wording that must survive later revision. Leave
  routine dialogue, action, and continuation paragraphs under their beat
  comment. Never retell lines the reader is about to read.

**Secrets and fragile lines:** keep secrets and future twists (stated or linked)
in a `.context/` secret note — never in a chapter's inline comments or any
outline a POV-limited writer opens (later POV-limited writers read comments). In
the comment on that passage, say only that the wording is fragile and must stay.
Keep `TK` markers and cut prose in comments at the spot they belong to.

**Writing and revising with comments:** speak plainly as you would to the
author, with no fixed template; never write `-->` (including Mermaid arrows)
inside a comment. Draft under beat comments linked to the outline's `#beat`
headings (or add beat comments right after an exploratory pass). On a revision,
read existing comments so you see what they protect, update only what you
changed, delete comments for cut prose, and leave the rest intact. Comments stay
after acceptance on manuscript and internal files; on directly published public
files (such as a public README or docs page), move lasting rationale into the
`.context/` note beside it before stripping comments to ship.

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
- **In comments, outlines, and notes:** link the outline beats, entities,
  setups/payoffs, sources, rules, style notes, and non-secret plans the passage
  draws on, using relative paths from the document's real path (in drafts too,
  per `/creative-writing-skills:draft-separately`). In Meridian Flow, links in comments track renames
  while staying out of clean reads and word counts; elsewhere, link key pages in
  the `.context/` note too.
- **Under a POV-limited brief:** link only to targets the brief lists or passed
  project files (never throwaway work-dir excerpts), name anything else in plain
  text, and don't open unpassed links in the chapter.

## Working Notes and Clean Reads

- **Working notes (`.context/<name>.md` beside the document or root):** hold
  document-scoped pre-drafting thinking — outlines, beat plans, secret/forward-twist
  notes, diagrams, scratch notes, blocking maps, dropped takes (durable project-wide
  facts and vetted research go in `kb/` or `research/`). Set these up before drafting; skip for quick snippets
  or minor edits. For
  document-scoped notes, start the **first body paragraph** (below any leading
  `#` heading) with `For [Chapter N](../<doc>.md)` and give beats linkable `##`
  headings; folder-wide notes omit `For`. Update notes in place when beats or
  plans change. Never touch `*-memory.md` files — only `reader-sim` and
  `character-sim` write them (`/creative-writing-skills:story-memory`).
- **Clean reads:** `prose` strips inline comments and unwraps internal links
  while keeping external URLs (`reader-sim`, `character-sim` on drafted
  chapters/scenes, POV-limited `writer` reading neighbors,
  publishing); `focus` strips comments and keeps links (`cold-reader`). `critic`
  reads `full` to audit intent vs. execution.
  - **In Meridian Flow:** pass the document's own path in its draft and make no
    copy — `read` applies `prose` to `reader-sim` and `character-sim`
    automatically (`character-sim` may still pass `format: "full"` on its
    passed character/reference sheets); tell `cold-reader` (`focus`) or a
    POV-limited `writer` reading neighbors (`prose`) which format to use, never
    the shell or `full`.
  - **Everywhere else:** write a throwaway review copy (fixes still go in the
    noted file). Copy the document, outside fenced code blocks delete every
    `<!-- ... -->` and `%% ... %%` comment and a leading `[Notes](...)` line,
    and for `prose` also turn each relative Markdown link into its plain label
    (`[Mo Chi](../kb/characters/mo-chi.md)` becomes `Mo Chi`), keeping images
    and `http`, `https` and `mailto` links. Search the copy for `<!--`, `-->`
    and `%%` before handing it over.
- **Publishing:**
  - **Manuscripts and standalone pieces** (fiction, essays, articles whose
    internal links point to backstage `kb/` or story notes): publish from a
    `prose` clean read (comments stripped, internal links unwrapped, external
    URLs kept).
  - **Public repo docs, READMEs, and wikis** (where relative links to other docs
    are reader-facing navigation, and the edited file ships directly): ship from
    a `focus` clean read (comments stripped, reader-facing relative links kept,
    no `.context/` links) and move any lasting rationale into the `.context/`
    note beside it so it survives when the draft is deleted. If a file relies on
    tool-managed HTML markers (such as a generated TOC), strip author comments
    by hand, around the markers.
  - When publishing an annotated or raw-Markdown view with inline comments
    visible, audit and strip internal author-to-agent notes (voice briefs,
    private remarks, `.context/` links) before shipping.

## Margin Comments

Margin comments hold open threads waiting on a change or author decision. Anchor
passage-level critique findings (`critic`) and open calls (`muse`, `spark`,
`press`) by quoting a few words from one paragraph with no link. Read open
comments before revising; whoever fixes a thread replies and resolves it,
leaving author calls open.

- **In Meridian Flow:** use the comment tools (never edit `.comments/` raw).
- **Everywhere else:** write each comment as one Markdown file in a
  `.comments/` folder beside the chapter (`chapters/.comments/<slug>.md`), the
  form Meridian Flow imports:
  ```markdown
  ---
  status: open
  author: <your name>
  created: '2026-01-31T09:30:00Z'
  quote: 'the exact words'
  prefix: 'up to 32 characters before the quote on its line'
  suffix: 'up to 32 characters after it on its line'
  tags: []
  ---

  On [Chapter title](../ch01.md):

  Is he too cruel here?
  ```
  Copy `prefix` and `suffix` exactly, spaces and markup included, so the comment
  finds its passage when the quote appears twice; leave either out when the quote
  starts or ends its line. In single-quoted values, write an apostrophe twice.
  Add replies below as `> **Name** · <date>` blockquotes, and set
  `status: resolved` to resolve one. Where you can't write files, put the
  comments in your reply, each opening with its quoted words.
