---
name: writing-loop
description: |
  Load only when the author asks for autonomous end-to-end chapter production (multi-agent drafting, blind reader simulation, critique, and revision), and settle the chapter plan first. A chapter draft or a request for feedback is not that ask.
metadata:
  type: mode-shift
---

# Writing Loop

The author has handed you a whole chapter or major scene. Run
`/creative-writing-skills:story-workflow` on it from plan to a draft worth their time, without
stopping between steps. All of it still applies except two things: you settle
the plan once instead of showing each draft, and the plan sets the review
coverage. If they asked for a `/creative-writing-skills:swarm` instead, `resources/swarm-strategies.md`
fits its shapes (race, partition, expand) to fiction.

## Settle the Plan First

Asking for this loop is not approving a plan, and neither is handing you a
draft: the author can't agree to a cost or direction they haven't seen. Before
the first spawn, propose these and get their yes:

- **The scene:** what it must do, which beats are confirmed and which are
  trials, and what a first-time reader should be left feeling or wondering
  (`/creative-writing-skills:story-planning` `resources/outlining.md`).
- **The premise:** the result of the skeptical-reader test in
  `/creative-writing-skills:story-workflow` § Set Direction. A hole is cheapest to fix before the
  prose exists.
- **The reviews:** each reviewer, its question, and what it could find that the
  others wouldn't; any repeated on another provider's model, which costs a full
  extra pass; and the number of rounds: the project's limit, or two where it
  sets none. The second round shows whether a repair nobody watched actually
  worked.

## Run It

Their yes covers every step in the plan and nothing beyond it, so a returned
draft or report is evidence for your next move, not a reason to stop and ask.
Log each spawn and its reason in the state note.

Review one clean copy (`/creative-writing-skills:story-memory` § Notes on a Chapter) and don't edit the
chapter while it's out, so every report describes the same text. Brief each
fresh reviewer per `/creative-writing-skills:story-memory` `resources/story-context.md` (no prior
scores, round numbers, or earlier review verdicts). Label a `reader-sim` report
non-blind when its context held spoilers or the plan.

When several fixes point to the same fault, a fresh `reader-sim` confirms a
misread you already revised to fix, or revisions oscillate between word swaps
and invented plot beats (or bloat the draft), stop patching lines. If a round
remains in the agreed plan, repair the beat or scene that causes it, or run a
cold redraft (`/creative-writing-skills:creative-writing-craft` `resources/prose-modes.md`;
`/creative-writing-skills:story-memory` `resources/story-context.md` § Between Passes). If the agreed
rounds are spent, hand the draft back with the defect named. Changes to the
agreed story, emphasis, or canon go to the author.

## Stop and Hand It Back

Polishing past the defects starts making the author's decisions, because in
fiction the words and the space each beat gets are the architecture. Stop at
whichever comes first:

- What remains is a question of taste, emphasis, how much stays unsaid,
  direction, or canon.
- The agreed rounds are spent.
- Another pass stops improving the draft.

Present it per `/creative-writing-skills:story-workflow` § Present, with each open defect, its
consequence, and the options.
