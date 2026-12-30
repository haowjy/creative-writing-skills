---
name: spine-rethink
description: >
  Use when you're about to fix the same spot a second time or explain away an
  earlier plot choice, when a story stays flat after revision, or when the
  author wants to rethink a beat, scene, chapter, arc, or the entire premise of
  the plot.
model-invocable: false
skills:
  available: [story-memory, creative-research]
subagents: [critic, reader-sim]
metadata:
  type: mode-shift
---

# Spine Rethink

Sometimes a beat, scene, chapter, arc, or whole plot doesn't need another
revision — the story choice underneath it is wrong. Polishing a scene that
shouldn't be there, or patching a plot with extra backstory and coincidences,
only buries the problem deeper while the story stays flat. Stepping back to
rethink the premise, plot, or beat itself lets you throw out what isn't working
and ask what the story actually wants to be.

**Match the size of the problem.** For a line, a beat, or a scene, ask: knowing
what I know now, would I put this in today? If not, cut it or rethink what that
beat or scene is really about, say so in a line, and carry on. The rest of this
skill is for rethinking a whole chapter, an arc, or the premise of the plot.

Read the story together — draft or manuscript, outlines, story notes, and the
author's original sparks and goal — not only the latest revision. Follow the
project's `AGENTS.md` and the author's confirmed intent; never change accepted
canon or rewrite prose until the author picks a direction.

## What to Question

- **What this story is actually about for a person.** Strip away the plot
  machinery, lore, and twists. Who wants what, what does it cost them, and why
  would a stranger care enough to keep turning pages tonight?
- **Patches propping up an earlier plot choice.** Trace where backstory,
  coincidences, extra explanations, awkward time skips, or out-of-character
  moves have piled up to protect an earlier idea. Look for the single premise
  flip or cut that makes several plot problems disappear at once.
- **Characters, subplots, and rules that no longer earn their keep.** Question
  every character, subplot, scene, world rule, or genre habit carried over from
  earlier drafts. Cut, merge, or invert rather than rescuing a tired plot by
  adding another twist, character, or lore layer.
- **What pulls a reader in — and what feels secondhand.** Where does the story
  land a jolt or earn feeling? What lived human or world logic gives its
  intended audience(s) a real foothold? Where has the plot settled into
  predictable tropes, or drifted close enough to an existing story to name?

**When spawned to diagnose (as a `critic`, for example):** stop here. Read
everything passed in your brief, skip line edits, and challenge the plot and
premise directly. Even settled canon and earlier plot choices are open to
challenge here: say which ones feel like the author's true heart of the story,
name what is genuinely alive, what is only propping up a broken plot choice,
what should be cut, and 2–3 genuinely different ways the premise or plot could
go. Edit no files.

## Get Outside Your Own Head

Ask the author for their gut read (what they want someone to feel, what feels
missing, what they refuse to give up) if those aren't already clear, before
briefing anyone.

It is hard to throw away a plot you helped build. When subagents are available,
bring in fresh eyes before proposing new directions (preferring cross-family,
high-pushback models from their lists):

- **`critic` with `/spine-rethink` loaded:** brief per `/story-memory`
  `resources/story-context.md` with explicit license to say "throw X out" and
  no line editing, leaving out your own diagnosis and the directions you favor.
- **Blind `reader-sim`:** brief per `/story-memory`
  `resources/story-context.md` § Reader-Sim. Its reaction shows the gap between
  what the story thinks it is doing and what a stranger actually feels and
  cares about.
- **Ground in reality and other stories:** load `/creative-research` for
  real-world events, primary sources, and legends the plot leans on, and to
  test whether the premise sits too close to a known work.

Without subagents, name the plot assumptions you are taking for granted and
challenge each one before keeping it.

## Separate the Heart of the Story from Accidental Plot Choices

Sort what the current story rests on:

- **Keep (unless the author drops it):** the author's original sparks,
  emotional target, voice or tone contract, and deliberate choices that still
  feel alive.
- **Fair game to throw out or flip:** early plot assumptions, patched-around
  twists, and characters or lore added only to solve an earlier snag.

## Offer Real New Directions, Not Tweaks

Present **2–3 genuinely different ways the premise, arc, or chapter could work:**

- Include at least one **re-center inside the current premise** (cutting,
  merging, or flipping a key plot choice without throwing away the whole setup)
  and at least one **rethink the premise itself** (a different emotional
  center, entry point, POV, or core plot built from the parts the author wants
  to keep).
- For each direction, say: **what it's about for a human**, **what it throws
  away**, **what plot snags disappear at once**, **what changes across existing
  notes, outlines, or chapters**, and **what stays open**.
- State your recommendation and why. When comparing competing premises cold
  helps, test short blind pitches with `reader-sim` (without revealing your
  pick).

Wait for the author's pick before rewriting or touching canon. Record the
chosen direction and rejected premises in the work directory (or planning
notes) so discarded plot assumptions do not creep back.
