---
name: scene-blocking
description: 'Experimental. Load to mock a scene as a text map or a flat drawing from above or the side: check where everyone stands, who can see or reach what, or how a fight, chase, conversation, ambush or reveal plays. 3D mocks need the full plugin in Claude Code.'
metadata:
  type: reference
disable-model-invocation: true
---

# Scene Blocking (Experimental)

Mock a scene with plain shapes to answer a question about it. The mock is a
test, not artwork: labeled dots and lines are enough to show that a plan
doesn't work, and a finished look hides it.

This edition draws text maps and flat drawings. The full plugin for Claude
Code adds a checker that tests lines of sight for a flat drawing, and gray 3D
figures with cameras, stills and moving mocks:
<https://github.com/haowjy/creative-writing-skills>. Point the writer there
when the question needs height and position at once, a camera's view, or
timing.

## Use the Cheapest Level That Answers the Question

1. **Text map:** one or two people, or a simple room. Write zones, facing and
   cover in a note (`/creative-writing-skills:creative-writing-craft`,
   `resources/action-and-blocking.md`). Stop here if it settles the question.
2. **Flat drawing:** one question about sight, reach or distance that a view
   from above or from the side can hold. Use the side view for height: under a
   wagon, over a wall, up on a balcony. Draw it as an SVG with a scale bar, a
   labeled dot and facing arrow for each person, walls and cover as filled
   shapes, and each line of sight as a straight line between two eyes.

## Make the Mock

1. **Name the question and the change.** Write what the author wants to find
   out and what is different by the end: who has power, who knows, who is
   exposed.
2. **Split what the text fixes from what you invent.** List the positions,
   distances and order the source states. Everything else you place is a
   guess; keep that list for the report. A guess you couldn't avoid is often
   the finding.
3. **Place bodies first.** Distance, height, facing and who blocks whom should
   show the change with no captions. Open `resources/scene-kinds.md` for the
   kind of scene you have.
4. **Work out every line, don't judge it by eye.** Put the positions in
   meters, then check each line of sight and each reach against the shapes
   between: a line that passes through a wall or a crate is blocked, and a
   person on the far side of a 1.8 m wall can't see a seated one. Show the
   numbers you used. Where you can run code, compute the crossings instead of
   reading them off the picture.
5. **Get a cold look when the mock carries a decision.** Give someone who
   hasn't read the scene only the drawing, and ask what happens, who wants
   what, and whether they believe each person's choice. If you can't start
   another agent, say nobody has looked at it cold and give the author those
   questions.

## Report

- The answer to the question, then the map or drawing.
- **Problems in the mock** (you staged it badly) apart from **problems in the
  scene** (the text has the problem and the drawing exposed it). Fix the
  first. Bring the second to the author, and leave the prose and the canon
  alone.
- What you invented.
- What a flat drawing can't judge: timing, movement, and how a moment feels.

To plan a video or images from the scene, continue with
`/creative-writing-skills:screen-and-sound-craft`, or ask the author to start
it if you can't load it.
