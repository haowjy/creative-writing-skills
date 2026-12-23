# Outlining, Chapters, and Scenes

How structural choices become chapter plans and scene beats a writer can draft
from. Pairs with `resources/story-architecture.md` for structural levers and
`/creative-writing-skills:creative-writing-craft` for pacing styles.

## Chapter Design

Chapters are reading units, not fixed structural units: a chapter can hold
multiple scenes or one continuous scene, and it can advance a plot or develop
character while the plot pauses. What makes a chapter work is internal
completeness and external pull:

- **Internal completeness:** the reader gets something whole from the chapter
  (a turn, a revelation, an emotional shift, a new complication, an evening in
  good company). Chapters that only move pieces from A to B feel like filler.
- **External pull:** the reader wants the next chapter, whether from an
  unanswered question, a new threat, or wanting more time with these people. A
  quiet chapter can close at rest; a hook bolted onto it undoes the rest it
  gave.

## Scene Design

A scene is a continuous stretch in a specific time and place. Settle what the
scene gives the reader and its pacing style before writing its beats:

- What would the reader miss if it were cut: a change, or the company, mood,
  comedy, rest, or wanted knowledge it delivers? (If nothing, cut or merge it.)
- Whose scene is it?
- What changes or deepens (knowledge, relationship, fortune, tension, texture)?
- How does it connect to neighboring scenes (cause, contrast, echo, or rest)?

Cut scenes that exist only to deliver information unless the story's form
promises them (documents, system readouts, interchapters); otherwise put the
information inside a scene already doing work.

## Writing an Outline

An outline is a blueprint a writer drafts from: specific enough to build on,
loose enough to leave sentence craft to the draft. Write structure, not prose.
Read existing outlines, character state, timeline, and prior chapters first so
new beats don't contradict established canon.

Each beat carries:

- What the scene is for (what it gives the reader, and its pacing style where
  it differs from the outline's default)
- What happens, in order, with the emotional register and trajectory
- Character state going in and going out (what changed, if anything)
- Information the reader gains, what stays withheld, and what the reader knows
  that the characters don't
- Intended reader questions, where the scene runs on curiosity or suspense (so
  blind `reader-sim` can be compared against what you meant)
- Setup and payoff links to other scenes
- Confirmed vs. trial status for anything provisional, so a writer never treats
  a trial as settled canon

Use inline Mermaid diagrams where they clarify tangled dependencies.

**Make beats and setup/payoff threads linkable.** Give each beat and
setup/payoff thread its own short heading, and keep the wording stable: inline
comments in the chapter link to the heading's slug (`#the-locked-door`). If you
rename a heading, update the links (`/creative-writing-skills:story-memory` `resources/chapter-notes.md`).
Default to Markdown outlines (`.context/<ch>-outline.md` or the project's
outline folder), starting a chapter-scoped note's **first body paragraph**
(below any `#` heading, because Meridian Flow skips leading headings) with
`For [Chapter N](../<ch>.md)` so Flow attaches it in the Notes popout; where
`/creative-writing-skills:atlas` is installed and the chapter is structurally dense or the author asks
for a browsable visual map, build a `.context/<ch>-outline.html` atlas with
`{#id}` cards for beats and setup/payoff threads.

**Premise and practicality check:** before handing beats to a writer, test that
off-POV actors, obstacles, and logistics hold up under skeptical scrutiny
rather than cooperating with the protagonist's beat. Where the story runs on
clash or long arcs, counter model defaults in the plan (`/creative-writing-skills:writing-principles`
AI tells): real opposition, what the ending costs, what stays unjudged, and
competing threads.

**Leave length to the writer.** Put a word count in an outline only when the
author asked for one. Then check that the beats can play in real time within
it, and if they can't, tell the author and offer to cut, merge, or split them.

## Outline vs. Discovery

Outlines are hypotheses, not contracts. If drafting reveals that a beat fights
the characters or the story, change the outline instead of forcing dead prose
to hit the plan. For discovery writers, knowing what the current stretch is for
(its central question, or the mood, relationship, or progress it carries) helps
catch dead ends without pre-plotting every turn.
