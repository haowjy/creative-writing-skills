---
name: writing-loop
description: |
  Invoke only when the author asks for an autonomous produce-review-revise loop on any writing artifact (chapter, outline, premise, world/character doc, or nonfiction). A draft or feedback ask is not that ask; states plan and runs.
metadata:
  type: mode-shift
disable-model-invocation: true
---

# Writing Loop

Run an autonomous produce/revise → independent review → repair loop on whatever
writing artifact the author hands you: a chapter or scene, an outline or beat
sheet, a premise or pitch, world/character notes, or a nonfiction draft. Follow
`/creative-writing-skills:story-workflow` (or `/creative-writing-skills:nonfiction-writing` for nonfiction), without stopping
between rounds to show intermediate drafts.

## State the Plan and Start

Invoking `/creative-writing-skills:writing-loop` is the author's go-ahead to run the loop—do **not**
stop and ask for approval of the plan, reviewers, or round count before
starting. State the plan concisely as you launch:

- **Artifact and target:** what you are drafting or revising, what it must do
  for its reader, and what stays fixed (confirmed beats, canon, voice) vs. open
  to change. In a premise, pitch, outline, or world/character doc, treat the
  author's own ideas as fixed unless they marked them open; clarify, cut, and
  fix holes around them, and bring replacements back as options.
- **Pre-flight check:** for new fiction prose, make sure the beat outline
  exists (`/creative-writing-skills:story-workflow` § Produce); for nonfiction, settle the reader job
  and five levers (`/creative-writing-skills:nonfiction-writing`); then run a quick premise/practicality
  check and apply any fix that stays inside open drafting room, noting what you
  fixed as you start.
- **Review coverage and round cap:** which reviewers you are running, each
  reviewer's question and model (using cross-family models where distinct
  perspectives help), and the round cap (what the author asked for, the
  project's limit, or **2 rounds** by default—the second round checks whether
  repairs actually worked).

Pause before launching **only** if the target artifact or direction itself is
missing or contradictory, or if the pre-flight check catches a hole that
requires changing confirmed canon or story direction.

## Run It

When the artifact is a kb page or an already accepted chapter, revise a copy in
the work directory; it replaces the original only when the author accepts it.
Log each spawn and its reason in a state note in the work directory, prep clean
copies of the same version before every review round, and don't edit the
artifact while reviews are out:

- **Chapter or scene prose:** clean copies of the same version (`prose` mode
  for blind `reader-sim` and craft `critic`, `focus` mode when a continuity
  `critic` needs links; `/creative-writing-skills:story-memory` `resources/chapter-notes.md`).
- **Outline or beat sheet:** a stripped copy to blind `reader-sim`, the full
  outline to `critic` (`/creative-writing-skills:story-memory` `resources/story-context.md`).
- **Premise or pitch:** the bare pitch (no intended effect, planned twists, or
  notes) to blind `reader-sim`, the full version to `critic`.
- **World or character doc:** `critic` with `/creative-writing-skills:worldbuilding` and the canon it
  touches; add `character-sim` when voice or motive is in question.
- **Nonfiction draft:** brief `cold-reader` for comprehension and a blind
  `reader-sim` for the target reader, per `/creative-writing-skills:nonfiction-writing` § Fresh Eyes.

For story work, brief every fresh reviewer per `/creative-writing-skills:story-memory` (no prior
scores, round numbers, or earlier review verdicts). Label a `reader-sim` report
non-blind when its context held spoilers or the plan.

When several fixes point to the same fault, a fresh `reader-sim` confirms a
misread you already revised to fix, or revisions oscillate between surface swaps
and bolted-on excuses (or bloat), stop patching lines. If a round remains,
repair the underlying beat, structure, or premise—or run a fresh-context cold
redraft (for prose, briefed per `/creative-writing-skills:story-memory`, drafted with
`/creative-writing-skills:creative-writing-craft`). If the round cap is spent, hand the artifact back
with the defect named. Changes to confirmed story direction, emphasis, or canon
go to the author.

## Stop and Hand It Back

Polishing past objective defects starts making the author's decisions, because
in writing the words, proportion, and framing *are* the architecture. Stop at
whichever comes first:

- What remains is a question of taste, emphasis, how much stays unsaid,
  direction, or canon.
- The round cap is spent.
- Another pass stops improving the artifact.

Present the result per `/creative-writing-skills:story-workflow` (or `/creative-writing-skills:nonfiction-writing`), with the
story choices you made for them, what changed across rounds, each open defect,
its consequence, and the options.
