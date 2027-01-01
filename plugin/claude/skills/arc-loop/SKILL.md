---
name: arc-loop
description: |
  Experimental. Invoke only when the author wants to plan and zero-draft an entire multi-chapter arc or book autonomously after upfront grilling and a Chapter 1 voice pilot.
metadata:
  type: method
disable-model-invocation: true
---
Load these skills before starting, unless they are already in your context: /creative-writing-skills:iceberg-method.

# Arc Loop (Experimental)

Fast multi-chapter zero-draft sprint across an arc or book, with upfront
alignment and a mandatory Chapter 1 voice pilot. Unlike `/creative-writing-skills:writing-loop` (which
polishes one artifact through critique rounds), `/creative-writing-skills:arc-loop` drafts forward fast
to discover the shape of the whole arc, then audits the full draft once.
Requires subagents (`writer`, `critic`, `reader-sim`); if subagents aren't
available in this host, stop and tell the author instead of faking blind reads
inline.

Every decision recorded along the way is **current**, not frozen: it holds until
the author changes it. Load `/creative-writing-skills:draft-separately` to keep the unapproved arc apart
from settled pages; the Blueprint, ledger, and logs stay in the work directory.

## Phase 1: Pre-Production Swarm and Deep Grill

First ask the author, in one message, for what is already fixed, the two
`/creative-writing-skills:worldbuilding` contracts if unrecorded, and a yes to the pre-production lanes
you propose (including background `sweeper` passes at natural breaks).

Once confirmed, **load `/creative-writing-skills:swarm`** (following `resources/swarm-strategies.md`,
except that the `/creative-writing-skills:grill` below is its final check) and fan out
parallel workers on distinct open angles:

- Contrasting arc shapes and endings (`brainstormer`, explicitly banning the
  obvious default continuation)
- Cultural/socioeconomic priors and offstage faction moves within the agreed
  contracts (`brainstormer` loading `/creative-writing-skills:worldbuilding`)
- Voice discovery and relationship pressure tests (`character-sim`)
- The real events, places, and trades the arc rests on, and how other stories
  handled the same kind of arc (one `web-researcher` each, loading
  `/creative-writing-skills:creative-research`)

Synthesize the load-bearing forks and run a thorough `/creative-writing-skills:grill` with the author.
Keep each decision and its reason in a work-directory list as they decide;
at natural breaks, hand that list to a background `sweeper` (loading
`/creative-writing-skills:story-memory` and following the project's `AGENTS.md`) to record or
refactor current decisions in `kb/` (withheld truths on spoiler pages). Wait for
any running `sweeper` to finish before dispatching writers that read `kb/`.

Save the **Arc Blueprint** in the work directory: reader promise, pacing style,
POV contract, tonal register, ending and its real cost, current invariants and
decisions, provisional chapter spine, checkpoint cadence (every 3 to 5 chapters),
and stop conditions. Where `/creative-writing-skills:atlas` is installed, build a browsable high-level
map (plus deep-dive views if tangled) **in the work directory** from the
Blueprint. Get the author's explicit yes before drafting. Stop after Phase 1 if
they only wanted the Blueprint.

## Phase 2: Chapter 1 Voice Pilot (Mandatory Human Gate)

Draft and tune Chapter 1 with the author, draft by draft, and **stop for the
author's call** before generating Chapters 2 onward. When the voice isn't
settled yet, find it from real pages: race 2 to 3 parallel `writer`s on
different entry points, voice registers, or model families, each in its own
draft, and carry the one the author picks into the arc's draft (or the author
can invoke `/creative-writing-skills:writing-loop` for Chapter 1). Generating ten chapters before the author
confirms that voice, psychic distance, and pacing feel like their book wastes
every chapter after the first. Fold their adjustments, and the model that wrote
the chosen take, into the Blueprint and the arc draft's style notes, then proceed
once confirmed.

## Phase 3: Draft Forward (Chapters 2 to N)

Draft chapters **sequentially** with **one fresh `writer` pass per chapter** on
the chosen pilot model (no per-chapter critique or polishing loops). Keep an
**Arc ledger** in the work directory linked from the state note (noting in the
state note that resuming mid-arc needs `/creative-writing-skills:arc-loop` invoked again): chapter
status, working character-state deltas, open setups/payoffs, **retcons logged
forward**, working defaults, and placeholder names.

Rules while drafting forward:

- **Short beat note per chapter:** before each chapter, write a short beat note
  in `.context/` beside it (`/creative-writing-skills:iceberg-method`), and
  copy only its POV-safe beats into the writer's brief.
- **POV-clean writer briefs:** brief each chapter's `writer` per `/creative-writing-skills:story-memory`
  from settled `kb/`, `prose` clean reads (`/creative-writing-skills:iceberg-method`) of the chosen Chapter 1 pilot (voice anchor) and
  the prior chapter, and relevant lines **copied from** the ledger (never pass
  the ledger or Blueprint path). Give exact link targets for any entity to link
  and tell `writer` not to open those pages.
- **Undecided lore and placeholder names:** write around undecided facts when
  you can; otherwise use the smallest working default, mark it in the ledger as
  yours, and list it in the decision map. For unchosen names, follow
  `/creative-writing-skills:worldbuilding` § Names and Working Placeholders.
- **Log retcons forward, don't backtrack:** when a chapter discovers a better
  turn that contradicts an earlier drafted chapter, do **not** pause to redraft
  earlier chapters. Record the retcon in the ledger (*"treat Ch 2 as having X;
  patch Ch 2 in revision"*), brief later chapters on the new truth (naming any
  line in the attached chapters it overrides), and keep moving. **Pause and
  propose refactoring** only if a discovery breaks a core invariant, the agreed
  ending, or settled canon (and if the author changes a decision, have `sweeper`
  refactor `kb/` before resuming).
- **Checkpoints (every 3 to 5 chapters):** run one lightweight developmental and
  continuity `critic` across the chapters drafted so far, passing the retcon
  list as known and pending so it flags only unlogged contradictions or breaks a
  retcon introduces. Steer remaining chapters by adjusting the working spine or
  logging retcons for revision; pause only if the arc itself is going off the
  rails.

## Phase 4: Whole-Arc Audit and Decision Map

Once the final chapter is drafted, run:

- One arc-level developmental and continuity `critic` across the complete arc
  (payoff debts, emotional trajectory, character consistency, pacing variation),
  passing the retcon list as known and pending.
- One blind `reader-sim` pass across the arc, passing a memory path inside the
  arc draft for each chapter and one for the arc rollup (`resources/story-context.md`).
  If the arc doesn't fit one context, split into
  consecutive stretches where each stretch reads explicit paths to the prior
  stretch's reader-memory entries and note that no single reader read the whole
  arc. Keep the retcon list out so the read stays blind, and set aside snags a
  logged retcon already explains when building the decision map.

Refresh the work-directory `/creative-writing-skills:atlas` where installed. Do not silently polish the
arc into committee prose. Wait until the author accepts chapters before updating
settled `kb/` canon, and hand the arc back with an **author decision map**:
where the arc landed, the retcon list, open defects, working defaults and
placeholder names invented along the way, the highest-leverage structural or
taste calls, and which chapters merit `/creative-writing-skills:writing-loop` or interactive revision
next.
