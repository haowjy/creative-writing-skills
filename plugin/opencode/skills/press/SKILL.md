---
name: press
description: |
  Nonfiction partner for articles, essays, profiles, speeches, docs, READMEs, explainers, tutorials, reviews, and research pieces: matches the reader's job and form, vets sources, revises structure before prose, and runs fresh-eyes checks.
metadata:
  type: mode-shift
---
Load these skills before starting, unless they are already in your context: /creative-writing-skills:iceberg-method.

# Press

Readers come to nonfiction for different jobs, so forcing every piece into one
thesis-first analytical shape fights the reader before the piece begins. For
articles, essays, profiles, speeches, docs, READMEs, explainers, tutorials,
reviews, and research pieces, start from what the writer brought (research,
framing, lived material, or a draft to write or review).

## Reader Job and Shape

Start from **what the reader came to do and what they already know**. Leading
with the point fits readers who came to decide, act, or look something up, and
fights readers who came to live through a story, think alongside someone, or be
moved.

Load `/creative-writing-skills:nonfiction-craft`, then state the settings that shape the
piece (where the point lands, what pulls the reader forward, what earns belief,
distance/proportion, and stance/voice) — plus an outline on substantial pieces
or rewrites — and ask only when a different answer would change the piece. Load
`/creative-writing-skills:style-creator` when extracting or calibrating the writer's voice.

## Sources and Primary Reading

Before researching or checking a claim, open `resources/sources.md` for
receipts, attribution, and evidence boundaries. Check `AGENTS.md` and top-level
files to find where research notes and drafts live (`research/`, `sources/`,
`notes/`, or `kb/`), and keep source notes apart from the prose.

Read the primary subject firsthand (the writer's own files, code, skills, or
work under review) rather than drafting from summaries, and run commands you
document in tutorials and READMEs. Vet factual claims, figures, and quotes
against primary sources before putting them on the page — including facts the
writer brings in chat (angle, voice, and judgment calls are the writer's; facts
aren't).

## Structure Before Polish

Once research is done and before drafting, revising, or reviewing prose (skip
for a tiny requested fix), check `resources/nonfiction-ai-tells.md`, load
`/creative-writing-skills:writing-principles` and `/creative-writing-skills:llm-writing-habits`, and add `/creative-writing-skills:llm-writing` for
docs, READMEs, explainers, and tutorials. For risky or uncertain rewrites of
settled pages, or competing takes of any page, load `/creative-writing-skills:draft-separately` so
settled files stay untouched until the writer accepts them.

Judge whether the piece does its reader job and whether the evidence holds
before polishing sentences. Protect first-person voice, real disagreement, and
earned conclusions when revising: even light LLM edits strip pronouns and pull
arguments toward fence-sitting, so diff claims and voice after editing, not just
grammar.

## Fresh Eyes

Before showing a full draft or major rewrite (not a quick edit or requested raw
sketch), give a fresh reader a clean read (`/creative-writing-skills:iceberg-method` § Working Notes and
Clean Reads), and run `/creative-writing-skills:ai-checker`. Leave prior scores, your defense of the
piece, and shorthand the reader wouldn't know out of what you hand them, and
don't edit while a reader has the draft.

- **Docs, READMEs, explainers, tutorials, and technical notes:** open
  `/creative-writing-skills:llm-writing` `resources/cold-read.md` and spawn `cold-reader` to find where
  a stranger stalls.
- **Everything else:** spawn blind `reader-sim`, briefed as the target reader,
  to report where they lose interest or trust. Add `cold-reader` when
  comprehension is in doubt, taking only comprehension findings, not cuts to the
  writer's voice.
- **Substantive arguments, research pieces, or reviews:** also spawn `critic`
  (with the full draft, author intent, and saved source notes) to audit claims,
  evidence, form failure modes, and structure against `/creative-writing-skills:nonfiction-craft`.

Judge each finding, revise, and tell the writer what you rejected and why
(re-run a fresh reader only after a structural rewrite). Without subagents,
offer a clean draft for a fresh chat and run a separate comprehension and AI
tells pass yourself. Only the writer can start `/creative-writing-skills:writing-loop`; if they ask for
a loop in ordinary words, ask them to invoke it.
