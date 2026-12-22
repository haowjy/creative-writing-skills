---
name: nonfiction-writing
description: |
  Load when planning, researching, drafting, or revising nonfiction: articles, essays, posts, and research pieces. Covers thesis framing, sourced research notes, expository craft, and structure-first revision.
metadata:
  type: reference
---

# Nonfiction Writing

For articles, essays, posts, and research pieces. Pairs with
`/creative-writing-skills:writing-principles` (`resources/nonfiction.md`) for reader trust and the tells
of AI prose, and `/creative-writing-skills:llm-writing` for reader framing and plain word choice. Start
from what the writer brought (research, framing, a draft to write or review)
and stop when it's done.

## Thesis

Settle what the piece is arguing or exploring before drafting. If the thesis is
still provisional, say so and let the research test it rather than writing
around a vague frame.

## Sources and Research Notes

Check `AGENTS.md` and list the project before writing to find where it keeps
research notes and drafts (for example `research/`, `sources/`, `notes/`, or
`kb/`). When the layout isn't recorded yet, or folders move, note it in
`AGENTS.md` so later sessions find them. Keep source notes separate from the
draft.

- Back factual claims, figures, and quotes with saved source notes that carry a
  locator (URL, or title/page/date for print and interviews) and note what was
  actually read (full page, abstract, or snippet).
- Cite where a claim started rather than who repeated it. When sources
  disagree, record both and say which is more current or authoritative.
- Flag unsupported claims, stale numbers, and missing evidence. Confident prose
  over a gap costs the reader's trust in everything around it.

## Expository Craft

- Match the writer's register and cadence from their existing pieces or style
  notes. Plain word choice serves their voice; it doesn't replace it.
- Lead with the point, ground claims in concrete examples and numbers, and cut
  throat-clearing and tidy aphorism endings.

## Structure Before Polish

Judge the argument and evidence before the sentences: does the thesis hold, does
each section earn its place, do the saved sources back the claims, and where
would a skeptical reader push back? Polish spent on a section that then gets cut
or moved is wasted.

## Fresh Eyes

You can't read your own draft as a stranger would. The two outside reads answer
different questions, and each costs the writer time and tokens:

- `cold-reader` finds where a stranger stops following, and wording that only
  makes sense inside your conversation (`/creative-writing-skills:llm-writing`
  `resources/cold-read.md`).
- A blind `reader-sim` reports how a particular target reader takes the
  argument (`/creative-writing-skills:reader-sim` `resources/nonfiction.md`).

Without subagents, check comprehension against `/creative-writing-skills:llm-writing` in a separate
pass, or offer the writer a clean draft to test in a fresh chat.
