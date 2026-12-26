---
name: writing-graph
description: >
  Load when drafting, revising, or reviewing a fiction or nonfiction piece:
  inline comments explaining why each beat, paragraph, and wording choice is
  there, links to everything it relies on, `.context/` working notes, clean
  reads for blind reviewers, and margin comments.
model-invocable: false
metadata:
  type: reference
---

# Writing Graph

Every passage sits in a graph of what it is for and what it relies on—at a high
level (chapter or piece, beat or section) and a low level (paragraph and
wording)—kept live through inline comments, cross-links, working notes, and
margin comments.

## Inline Comments (When Writing or Revising)

When writing or revising a draft (fiction or nonfiction), leave inline comments
(`<!-- ... -->` or `%% ... %%`) in the document from the first draft on,
without waiting for the piece to settle:

- **Below the top `#` heading, one for the chapter or piece:** what it is for
  and what holds all the way through it, linked to its `.context/` outline,
  style file, and non-secret notes or sources.
- **Above each beat or section, one for the beat** (a run of short dialogue or
  action lines is one beat): what it does for the chapter or piece. If you can't
  name a job for a beat you wrote, cut or merge it; if the passage is outside
  your brief, report it instead.
- **Above each paragraph, one for the paragraph** (a quick run of one-line
  paragraphs, such as back-and-forth dialogue, can share one): why it's there,
  what it sets up or relies on, why a wording has to stay, and what is fragile.
  Never retell lines the reader is about to read.

Explain each choice the way you'd tell the author out loud, in whatever wording
or length fits; never write `-->` inside a comment. On a revision or polish,
read the existing comments before editing so you see what they protect, update
only the beats and paragraphs you write or change, delete comments for what you
cut, and leave the rest intact. Comments stay in the document after acceptance.
Open `resources/inline-comments.md` (in the folder holding this `SKILL.md`) for
outline-beat drafting, beat-job examples, fragile lines, and unresolved `TK`
markers.

## Link Everything

- **In prose:** link every entity or topic with a project page (character,
  place, faction, item, rule, source, or canonical term) on its first mention,
  using a standard relative Markdown link, unless the link would give away an
  unrevealed identity. Never put a `.context/` link in prose outside a comment.
- **In inline comments, outlines, and project notes:** link every outline beat,
  entity, setup and payoff, source, world rule, style note, prior page, and
  non-secret plan the passage draws on. Use relative paths that work from the
  document's real path, in a draft too (`/draft-separately`).
- **Under a POV-limited brief:** link only to targets the brief lists or project
  files it passed (never throwaway work-dir excerpts), name anything else in
  plain text, and don't open links already in the chapter. Keep secret and
  future-twist links in the chapter's `.context/` note, never in inline
  comments, so later POV-limited writers never see them.

## Margin Comments (When Reviewing or Flagging Calls)

Anchor passage-level critique findings (`critic`) and open calls waiting on the
author (`muse`, `spark`, `press`) on the exact passage as margin comments: use
Meridian Flow's `comment` tool, or `resources/comment.py` (in the folder holding
this `SKILL.md`) elsewhere—never edit `.comments/` as raw files in Meridian
Flow. Keep each thread open until dealt with; whoever fixes it replies with what
changed and resolves it.

## Clean Reads and Working Notes

- **Working notes (`.context/` beside the document):** hold outlines, beat
  plans, secret or forward-twist links, research, blocking maps, and dropped
  takes. Start a document-scoped note's first body paragraph (below any leading
  `#` heading, because Meridian Flow skips leading headings) with
  `For [Chapter N](../<doc>.md)` (or the piece's title and path).
- **Clean reads:** `reader-sim`, `critic`, `cold-reader`, and a POV-limited
  `writer` reading neighboring chapters read without inline comments. In
  Meridian Flow, give the reviewer the document's own path in its brief and make
  no copy: `read` hides inline comments from `reader-sim` and `critic`
  automatically; for anyone else, name the format in the brief (`prose`, or
  `focus` to keep links). Have them open documents with `read`, never the shell
  or `full` on `read`. Everywhere else, give them a copy made with
  `resources/clean_read.py`.
- **Publishing:** publish from a `prose` clean read. Where the edited file
  itself is what gets published (such as a blog or docs repo), keep inline
  comments in the draft copy only.

Open `resources/notes-and-tools.md` for `.context/` conventions, `prose` vs.
`focus` clean reads, `clean_read.py`, and `comment.py`.
