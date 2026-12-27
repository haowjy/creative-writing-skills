---
name: iceberg-theory
description: |
  Load when planning, drafting, revising, or reviewing fiction or nonfiction: inline comments beneath outline beats, draft beats, and paragraphs, progressive-disclosure links across text and notes, `.context/` working notes, clean reads for blind readers and publishing, and margin comments.
metadata:
  type: reference
---

# Iceberg Theory

In the iceberg theory, what the writer knows but leaves off the page gives the
page its weight. With AI, that knowledge vanishes with the chat unless it lives
in the document through inline comments, links, and `.context/` notes. Record
the work beneath the page without making the prose minimalist (lush, comic,
system-heavy, and omniscient pages keep their density); in nonfiction, keep the
claims, citations, and caveats a reader needs on the page.

## Inline Comments

Apply the same split to **outlines, pitches, and drafts** (fiction or
nonfiction): surface text holds what happens or what the reader reads; inline
comments (`<!-- ... -->` or `%% ... %%`) hold what sits underneath, from the
first draft on, without waiting for the piece to settle:

- **In outlines and pitches:** in outlines, keep visible text to terse events
  (or, in nonfiction, points) in order, never pre-drafted prose, with links to
  entities and KB pages. Name each beat heading for what happens (not what it
  sets up), and put dependency diagrams (Mermaid) and setup/payoff thread lists
  in a separate `.context/` note — clean reads keep headings and diagrams. In a
  pitch, visible text is the pitch as a reader would meet it. Put what sits
  underneath in an inline comment above each act, chapter, beat, or pitch
  section: what it is for, pacing style where it differs, character state in and
  out, intended reader questions, setup and payoff links, withheld facts, and
  confirmed vs. trial status.
- **In drafts — below the top `#` heading, one for the chapter or piece:** what
  it is for and what holds all the way through it, linked to its `.context/`
  outline, style file, and non-secret notes or sources.
- **In drafts — above each beat or section, one for the beat** (a run of short
  dialogue or action lines is one beat): what it does for the chapter or piece
  — beyond plot, a fiction beat's job may be voice, rest, tempo, company,
  texture, or planting (don't defend a theme like "this shows his grief"). If
  you can't name a job for a beat you wrote, cut or merge it; if the passage is
  outside your brief, report it instead.
- **In drafts — above each paragraph, one for the paragraph** (a quick run of
  one-line paragraphs, such as back-and-forth dialogue, can share one): why it's
  there, what it sets up or relies on, why a wording has to stay, and what is
  fragile. Never retell lines the reader is about to read.

**Secrets and fragile lines:** keep secrets and future twists — stated or linked
— in a `.context/` secret note, never in a chapter's inline comments or in any
outline file a POV-limited writer opens (a later POV-limited writer reads the
comments). In the chapter comment, say only that the wording is fragile and must
stay. Put unresolved `TK` markers and cut prose inside a comment at the spot
they belong to.

**Drafting and revising with comments:** explain each choice the way you'd tell
the author out loud, in whatever wording or length fits; never write `-->`
(including Mermaid arrows) inside a comment. Draft freely under beat comments
linked to the outline's `#beat` headings (on an exploratory pass without an
outline, add beat comments right after drafting). On a revision or polish, read
existing comments before editing so you see what they protect, update only the
beats and paragraphs you write or change, delete comments for what you cut, and
leave the rest intact. Comments stay in the document after acceptance.

## Link Everything

Link freely across both the text and the notes for progressive disclosure — so
inline comments stay short and scannable instead of pasting backstory, world
rules, or research into the chapter, while the author and later agents can jump
straight from any mention or comment down to the full page. Don't hold back
internal links in the working draft: `prose` clean reads strip them for blind
readers and publishing.

- **In prose:** link every entity or topic with a project page (character,
  place, faction, item, rule, source, or canonical term) on its first mention,
  using a standard relative Markdown link. If a page would reveal an unrevealed
  identity before the story does, link a short placeholder page named for the
  role readers already see, or leave it unlinked (unchosen fiction names: per
  `/creative-writing-skills:worldbuilding` § Names and Working Placeholders). Link a source the
  reader should be able to follow by its external URL; clean reads keep external
  URLs. Never put a `.context/` link in prose outside a comment.
- **In inline comments, outlines, and project notes:** link every outline beat,
  entity, setup and payoff, source, world rule, style note, prior page, and
  non-secret plan the passage draws on. Use relative paths that work from the
  document's real path, in a draft too (`/creative-writing-skills:draft-separately`). In Meridian Flow,
  links inside inline comments resolve as live links (including rename tracking)
  while staying out of clean reads and word counts; outside Meridian Flow, link
  checkers may skip inline comments, so link key pages in the `.context/` note
  too.
- **Under a POV-limited brief:** link only to targets the brief lists or project
  files it passed (never throwaway work-dir excerpts), name anything else in
  plain text, and don't open links already in the chapter.

## Working Notes and Clean Reads

- **Working notes (`.context/<name>.md` beside the document or project root):**
  hold pre-drafting thinking — outlines, beat plans, secret or forward-twist
  notes and links, dependency diagrams, research, blocking maps, and dropped
  takes (durable cross-chapter facts still go in `kb/` or `research/`). Set up
  document-scoped notes before drafting (skip for quick snippets or minor
  edits): start the **first body paragraph** (below any leading `#` heading,
  because Meridian Flow skips leading headings) with `For [Chapter N](../<doc>.md)`
  (or the piece's title and path) and give beats linkable `##` headings. Folder-wide
  notes omit the `For` line. Update existing notes in place as the draft changes.
  Leave `*-memory.md` files alone: they hold what a simulated reader or
  character believes, mistakes included, and only `reader-sim` and
  `character-sim` write them (`/creative-writing-skills:story-memory`).
- **Clean reads:** `prose` removes inline comments and unwraps internal links
  while keeping external URLs (`reader-sim`, `ai-checker`, POV-limited `writer`
  reading neighboring chapters, publishing); `focus` removes inline comments and
  keeps links (`cold-reader`). `critic` reads `full` (surface plus inline
  comments) so it sees outline metadata, fragile-line guards, and intent vs.
  execution.
  - **In Meridian Flow:** give the reader the document's own path (chapter,
    outline, or pitch), in its draft, and make no clean copy — `read` applies
    `prose` to `reader-sim` automatically; tell `cold-reader` (`focus`) or a
    POV-limited `writer` reading neighboring chapters (`prose`) which read
    format to use. Have clean-read agents open documents with `read`, never the
    shell or `full` on `read`.
  - **Everywhere else:** write a throwaway copy into any temporary review folder
    with `resources/clean_read.py` (in the folder holding this `SKILL.md`) so the
    clean reader never opens the noted file (fixes still go into the noted file):
    ```bash
    python3 <skill-folder>/resources/clean_read.py ch01.md -o <review-dir>/ch01.md          # prose (default)
    python3 <skill-folder>/resources/clean_read.py --mode focus ch01.md -o <review-dir>/ch01.md
    ```
- **Publishing:** publish from a `prose` clean read (or `resources/clean_read.py`).
  Where the edited file itself is what gets published (such as a blog or docs
  repo), keep inline comments and links to project pages in the draft copy only.

## Margin Comments

Margin comments are open threads waiting on a change or decision. Anchor
passage-level critique findings (`critic`) and open calls waiting on the author
(`muse`, `spark`, `press`) on the exact passage: quote a few words from within
one paragraph that contain no link. Read open comments before revising a
document; whoever fixes a thread replies with what changed and resolves it,
leaving author decisions open.

- **In Meridian Flow:** use the `comment` tool (never edit `.comments/` raw).
- **Everywhere else:** use `resources/comment.py` (`-h` covers listing,
  replying, and resolving):
  ```bash
  uv run <skill-folder>/resources/comment.py add ch01.md --quote "exact words" --body "Is he too cruel here?" --author <your-name>
  ```
