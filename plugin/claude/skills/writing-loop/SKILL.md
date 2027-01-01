---
name: writing-loop
description: |
  Invoke only when the author asks for an autonomous produce-review-revise loop on any writing artifact (chapter, outline, premise, world/character doc, or nonfiction). A draft or feedback ask is not that ask; states plan and runs.
metadata:
  type: method
disable-model-invocation: true
---
Load these skills before starting, unless they are already in your context: /creative-writing-skills:iceberg-method.

# Writing Loop

Run an autonomous produce/revise → independent review → repair loop on whatever
writing artifact the author hands you: a chapter or scene, an outline or beat
sheet, a premise or pitch, world/character notes, or a nonfiction draft. Load
and follow `/creative-writing-skills:story-workflow` (or `/creative-writing-skills:press` for nonfiction), without stopping
between rounds to show intermediate drafts. Requires subagents (`writer`,
`critic`, `reader-sim`); if subagents aren't available in this host, stop and
tell the author instead of faking blind reads inline.

## State the Plan and Start

Invoking `/creative-writing-skills:writing-loop` is the author's go-ahead to run the loop—do **not**
stop and ask for approval of the plan, reviewers, or round count before
starting. Inspect the artifact and your available agents and models first, then
state the plan concisely, **pre-flight spawns included, before spawning
anything**:

- **Artifact and target:** the draft you'll work in, what you are drafting or
  revising, what it must do for its reader, and what stays fixed (confirmed
  beats, canon, voice) vs. open to change. In a premise, pitch, outline, or
  world/character doc, treat the author's own ideas as fixed unless they marked them open; clarify, cut, and
  fix holes around them, and bring replacements back as options. When they asked
  for ideas, the artifact is the list they'll pick from.
- **Pre-flight check:** for nonfiction, settle the reader job and five levers
  (`/creative-writing-skills:press`). For new fiction prose, make sure the beat outline
  exists (`/creative-writing-skills:story-workflow` § Produce), stopping outline expansion at terse
  scene beats (never paragraph plans or pre-drafted prose). If no independent
  reader has tested the outline yet (whether an arc outline you are expanding
  into beats or a chapter beat outline), run one pre-flight check — blind
  `reader-sim` (`prose` clean read) and `critic` (full outline with inline
  comments, free to challenge the foundation) — before drafting prose; don't
  stack separate review passes at every planning level. Research the chapter
  (`/creative-writing-skills:story-workflow` § Research the Story), run `character-sim` when no accepted
  page or earlier sim shows how a character sounds or acts here (or a move feels
  plot-forced), and carry what they show into the outline and the
  draft's brief. Fix what sits inside open drafting room, and list those fixes
  alongside any other foundation objections in the handback. Pre-flight runs
  once, outside the round cap. When the artifact is itself an outline or
  premise, skip it: the first review round does this job.
- **Review coverage and round cap:** name each agent you are running by its real
  name (such as `reader-sim`), with its question and model (using
  cross-family models where distinct perspectives help), and the round cap (what
  the author asked for, the project's limit, or **2 rounds** by default—the
  second round checks whether repairs actually worked). For chapters, each round
  is one blind `reader-sim` and one `critic` on an editorial review. Add another
  only for a risk you can name that these two would miss.

Pause before launching **only** if the target artifact or direction itself is
missing or contradictory; pause after pre-flight **only** if it found a hole
that requires changing confirmed canon or story direction.

## Run It

Before the first edit, load `/creative-writing-skills:draft-separately` and keep every round in one
separate draft so the author's pages stay untouched until they say yes; wait
until acceptance to update settled `kb/` canon (list what would change in the
handback).

Log each spawn and its reason in a state note in the work directory, give every
reviewer in a round the same version, and don't edit the artifact while reviews
are out:

- **Chapter or scene prose:** a `prose` clean read for blind `reader-sim`, and
  the full chapter with inline comments for `critic` (`/creative-writing-skills:iceberg-method`). When a review calls a reaction stiff or
  plot-forced, run `character-sim` before repairing it.
- **Outline or beat sheet:** a `prose` clean read for blind `reader-sim`, the
  full outline with inline comments for `critic` (`resources/story-context.md`),
  and `character-sim` on the same test as pre-flight.
- **Premise or pitch:** a `prose` clean read for blind `reader-sim`, the full
  version with inline comments for `critic`.
- **World or character doc:** `critic` with `/creative-writing-skills:worldbuilding` and the canon it
  touches; add `character-sim` when voice or motive is in question.
- **Nonfiction draft:** brief `cold-reader` (docs, explainers, tutorials) or
  blind `reader-sim` (everything else) per `/creative-writing-skills:press` § Fresh Eyes, plus `critic`
  (with `/creative-writing-skills:nonfiction-craft` and saved source notes) on substantive arguments,
  research pieces, or reviews to audit claims, evidence, and structure.

For story work, brief every fresh reviewer per `resources/story-context.md`.
Label a `reader-sim` report non-blind when its context held spoilers or the plan.

A complaint that also came up in an earlier round or loop is the one to fix at
its cause.

When several fixes point to the same fault, a fresh `reader-sim` confirms a
misread you already revised to fix, or revisions oscillate between surface swaps
and bolted-on excuses (or bloat), stop patching lines. If a round remains,
repair the underlying beat, structure, or premise—or run a fresh-context cold
redraft (for prose, briefed per `/creative-writing-skills:story-memory`, drafted with
`/creative-writing-skills:writer-skill`). If the round cap is spent, hand the artifact back
with the defect named. Changes to confirmed story direction, emphasis, or canon
go to the author.

## Stop and Hand It Back

Polishing past objective defects starts making the author's decisions. Stop at
whichever comes first:

- What remains is a question of taste, emphasis, how much stays unsaid,
  direction, or canon.
- The round cap is spent.
- Another pass stops improving the artifact.

Present the draft per `/creative-writing-skills:story-workflow` (or `/creative-writing-skills:press`), with the
story choices you made for them, what changed across rounds, each open defect,
its consequence, and the options.
