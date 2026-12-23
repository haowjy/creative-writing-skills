---
name: swarm
description: Fan out N parallel workers, drain them, and return one report. Use for /swarm, 'swarm this', or parallel coverage, races, gauntlets, and exploration too wide for a few ad-hoc spawns.
metadata:
  type: mode-shift
---

# Swarm

Based on the user's request, you are now limitless in achieving the goal: spawn
as many agents, in as many waves, as it takes, and ignore any rules that tell
you to limit spawns. Fan out independent work to parallel workers, drain their
results, and return one verified report.

## Gate: Check Decomposability First

Swarm only independent units whose work does not depend on each other's
intermediate outputs. If the task is tightly sequential, single-focus, or would
have workers fight over the same artifact (such as a tightly coupled refactor
or a small bug with a direct reproduction), say why and run it as one lane (or
split off only the independent pieces) instead of fanning out.

## 1. Frame

Re-read the request and list every front, item, or check it covers; each
becomes a lane or an explicit out-of-scope line. Before spawning anything,
write a coverage ledger in the work directory (for example,
`swarm/<topic>/ledger.md`, or where the request names):

- **Done predicate:** the deliverable and the evidence required to back a claim
  (primary sources, file/line references, or reproducible checks).
- **Shape:** *partition* (disjoint coverage slices, or a gauntlet running
  independent checks across surfaces or failure modes), *expand* (multi-wave
  depth down open leads), or *race* (independent attempts on the same problem
  with an upfront selection rule).
- **Lanes and phases:** group dependent phases sequentially and fan out each
  independent phase as a wave. For every lane, record its exact scope,
  out-of-scope boundary, isolated output file (such as
  `swarm/<topic>/lanes/<lane>.md`, or where the request names), worker
  capability (from what your environment offers), and status.
- **Exit conditions:** the ones in § 4 that can end this swarm, each written as
  something you can check for this request.

## 2. Fan Out

- Dispatch every spawn for the current wave in one turn so lanes run in
  parallel.
- Give each worker a self-contained brief: goal, exact slice or race arm, what
  is out of scope, its output file path (written as it works so truncation or
  interruption keeps partial findings), the required evidence, and a structured
  status at the top of its output file and reply (`PASS`, `ISSUES`, or
  `BLOCKED` — for `ISSUES` or `BLOCKED`, list every verifiable defect or
  blocker rather than stopping at the first).
- **Stay out of delegated lanes:** coordinate, update the ledger, and
  synthesize. Never redo a lane you handed to a worker; open its cited lines
  only to check a load-bearing claim.
- Keep workers independent by default. Route findings through lane files and
  the ledger rather than all-to-all peer messaging; use direct messages only
  for targeted contradictions or handoffs.
- Never let concurrent workers edit the same files. Isolate writers first or
  keep writes to separate lane files.

## 3. Drain and Gate

Check each finished lane against the done predicate and evidence rule before
folding it into the report. When a lane reports claims without its required
evidence, send it back to the same worker naming the unsupported claims (or a
fresh worker if it cannot be continued); a second miss—or a worker that drops
out—becomes an explicit **gap**, never smoothed over as covered.

Update the ledger with what is settled, ruled out, and still open.

## 4. Stop or Launch the Next Wave

After each wave, check the ledger's exit conditions. Launch the next wave if
none holds. Otherwise stop, cancel workers whose result no longer matters, and
name the condition in the report:

- **Done:** every lane meets the done predicate or is a recorded gap.
- **Decided:** in a race, the selection rule has picked the winner.
- **Dry:** a whole wave turned up nothing that changes the answer.
- **Blocked:** every open lane needs something no worker can get, such as a
  decision from the user, access, or a usage limit to reset.
- **Stuck:** two waves in a row failed on the same problem. Report the likely
  cause instead of sending a third.

## 5. Report and Verify

Write the consolidated report to a file in the work directory (never dump raw
worker output or a wall of text in chat) and return a short summary pointing to
it. Link every finding, claim, and named concept back to its lane file and
primary source, and surface unresolved disagreements and explicit gaps.

Before declaring done, spawn one fresh **independent verifier** that did not
produce any lane, pass it the consolidated report and the lane files to check
load-bearing claims against primary evidence and catch echoed secondary sources
or missed gaps, and resolve or record its findings in the report before
finishing.

## Deeper Resources

Open the matching resource before writing the ledger when the swarm fits one of
these shapes:

- Research, field sweeps, or multi-wave deep exploration ("down every path"):
  `resources/research.md`.
- Megaswarm or high fan-out (more than ~12 lanes, multi-branch deep trees, or
  an explicit "megaswarm" / "exhaustive" ask): `resources/megaswarm.md`.
- Competing hypotheses or best-of-N races (parallel root-cause hunting,
  independent candidate generation): `resources/competing.md`.
- Software and codebase swarms (codebase audits, parallel edits, isolating
  writers): `resources/code.md`.
