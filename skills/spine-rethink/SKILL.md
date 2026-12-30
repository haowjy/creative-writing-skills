---
name: spine-rethink
description: >
  Use when you're about to fix the same spot a second time or explain away an
  earlier choice, when a story stays flat after revision, or when the author
  wants to tear down a premise, arc, chapter, or scene: drops the sunk cost and
  asks what should be there at all.
model-invocable: false
skills:
  available: [story-memory, creative-research]
subagents: [critic, reader-sim]
metadata:
  type: mode-shift
---

# Spine Rethink

When the foundation underneath a line, scene, chapter, or premise is weak,
polishing the surface only buries the crack under extra explanations and
coincidences. Stepping back to ask what belongs there at all solves in one
structural move what ten rounds of edits can't.

**Match the size of the problem.** For a line, a beat, or a scene, ask: knowing
what I know now, would I put this in today? If not, cut it or rebuild it from
what the scene is for, say so in a line, and carry on. The rest of this skill is
for a chapter's spine, an arc, or a premise.

For those, step out of polishing prose or patching notes and inspect the whole
story stack — manuscript or draft, outlines, KB, planning notes, and the
author's original sparks and goal — not only the latest revision. Follow the
project's `AGENTS.md` and the author's confirmed intent; never change accepted
canon or rewrite prose until the author picks a direction.

## Lenses

- **Human and emotional engine.** Strip away plot machinery, lore, and twists.
  What is this actually about for a human being? Who wants what, what does it
  cost them, and why would a stranger care enough to keep reading tonight?
- **Patched premises and accumulated excuses.** Trace where backstory patches,
  coincidences, extra explanations, awkward time gaps, or out-of-character moves
  have piled up to defend an earlier choice. Look for the single premise flip or
  deletion that makes several problems vanish at once.
- **Dead weight and inherited scaffolding.** Question every character, subplot,
  scene, world rule, or structural frame carried over from earlier drafts or
  genre habit. Prefer fewer moving parts doing double duty — cut, merge, or
  invert rather than rescuing a weak spine by bolting on another twist,
  character, or lore layer.
- **Reader pull, familiarity, and originality.** Where does the story land a
  jolt or earn feeling? What recognizable foothold does it give its intended
  audience(s) (lived human and emotional logic, real social or historical
  behavior, or intuitive rules they can reason with)? Where does it settle into
  predictable tropes, or echo an existing work closely enough to name?

**When spawned to report a rethink diagnosis (as a `critic`, for example):**
stop here. Read the full stack passed in your brief, skip line edits, and
challenge the foundation directly. The story's contract, canon, and settled
premises are open to challenge here; say which ones look like the author's
deliberate choices, name what is genuinely alive, what is propping up a broken
assumption, what should be thrown out, and 2–3 ways the foundation could work
harder. Edit no files.

## Challenge Your Anchoring

Ask the author for their gut read (what they want someone to feel, what feels
missing, what is non-negotiable) if those aren't already clear, before you brief
anyone.

You anchor on what you helped build. When subagents are available, bring in
fresh eyes before proposing directions (preferring cross-family, high-pushback
models from their lists):

- **High-level `critic` with `/spine-rethink` loaded:** brief per
  `/story-memory` `resources/story-context.md` with explicit license to say
  "throw X out" and no line editing, leaving out your own diagnosis and the
  directions you are leaning toward.
- **Blind `reader-sim`:** brief per `/story-memory` `resources/story-context.md`
  § Reader-Sim. Its report exposes the gap between what the notes claim and what
  a stranger actually feels and for whom.
- **Ground in reality and prior works:** load `/creative-research` for the
  real-world events, primary sources, and legends the story rests on, and to
  test whether the premise sits too close to a known story.

Without subagents, state the current foundation's load-bearing premises
explicitly and attack each one before keeping it.

## Separate Bedrock From Scaffolding

Sort what the current story rests on:

- **Bedrock (kept unless the author drops it):** the author's own sparks,
  emotional target, voice or tone contract, and deliberate choices that still
  carry weight.
- **Inherited scaffolding (fair game to cut or invert):** accidental early
  assumptions, patched-around decisions, and lore or cast added only to solve an
  earlier snag.

## Bring Real Foundations, Not Tweaks

Present **2–3 genuinely different foundations** — never cosmetic wording or prop
swaps on the same setup:

- Include at least one **simplify in place** option (what to cut, merge, or flip
  inside the existing frame) and at least one **destroy to create** option (a
  different emotional center, entry point, POV, or premise built from the kept
  bedrock).
- For each foundation, name: **what it's about for a human**, **what it throws
  away**, **what single move fixes the old snags**, **what it costs** (including
  downstream notes, outlines, or chapters that would change), and **what is
  still unsolved**.
- State your recommendation and why. When comparing competing foundations cold
  helps, test short blind pitches with `reader-sim` (without revealing your
  pick).

Wait for the author's pick before rewriting or touching canon. Record the
rethink synthesis and rejected directions in the work directory (or planning
notes) so discarded assumptions do not creep back.
