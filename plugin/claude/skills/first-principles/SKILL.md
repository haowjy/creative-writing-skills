---
name: first-principles
description: 'Use when the problem''s framing is in question — inherited constraints, copied architectures or UIs, stalled attempts, or the user asks for first principles: check primary sources and references, separate verified facts from assumptions, and settle with the user which foundational issues to solve.'
metadata:
  type: mode-shift
disable-model-invocation: true
---

# First Principles

Load `/creative-writing-skills:explore-and-engage` if it isn't already loaded.

Step back from the proposed solution, existing framing, and precedent. Strip the
problem down to what is directly verified to be true, rebuild what the real
problem is from there, and work through it with the user before designing or
committing.

## Read the Sources and Trace the Constraints

Read the primary sources in full before challenging anything: the thing itself
(the code, product, UI, data, or manuscript), the project's docs and KB, what
the user handed over, and every external reference or precedent in play (other
architectures, shipped UIs, prior art). Delegate wide sweeps to `explorer`,
check outside references from primary sources (`/creative-writing-skills:research-web`, or a researcher
when available), and trace where unexplained constraints or framings originated
with `session-miner`.

## Separate Bedrock From Inheritance

Focus on what is load-bearing rather than filling out a catalog:

- **Real goal, solution-free.** State the outcome required without naming the
  current architecture, UI pattern, or mechanism.
- **Verified facts vs. inheritance.** Sort the beliefs the current framing
  depends on:
  - *Verified fact:* checked directly against the system, data, or primary
    source (not "a doc says so" or "everyone does it").
  - *Deliberate human choice:* a tradeoff the owner chose, with its reason.
    Keep it visible and question it with the owner rather than dropping it
    silently.
  - *Unverified assumption or inherited limit:* copied from a reference, left
    over from a constraint that is gone, or believed without checking. Trace
    where it came from and what changes without it.
- **Ground-up minimum, references without analogy.** From the verified facts
  alone, work out the smallest version that achieves the real goal from
  nothing — the gap to the current approach shows what is habit rather than
  need. For every pattern another architecture, UI, or precedent uses, separate
  what *their* constraints forced from what holds under your own facts, and
  import nothing whose reason doesn't apply here.

## Work Through the Real Issues With the User

Bring the user the few load-bearing issues that reshape the problem, not a
catalog of minor observations. Ask the basic questions people usually skip
("why do we still require X?", "without Y, would we build this at all?"), and
expect some to have no good answer.

Stay in dialogue until you and the user agree on which foundational issues to
solve, which inherited limits to drop, and which choices stand. Running without
a human, proceed on the framing the evidence best supports and state in your
output which framing calls you made and what each changed, so your caller can
overrule them.

State your own premises explicitly and attack them, or bring in a fresh session
to challenge them.

## Converge on What to Solve and Test

End with a concrete handoff, not open-ended analysis:

- **The reframed problem(s)** to solve, stated without baking in an old solution.
- **What changed:** the assumptions or inherited limits dropped, the verified
  facts and kept choices that anchor the path, and any simpler ground-up
  direction that opened up.
- **The cheapest test:** the single unverified belief the chosen direction
  depends on most, and the smallest check that could falsify it before
  committing.

Write this into the work directory.
