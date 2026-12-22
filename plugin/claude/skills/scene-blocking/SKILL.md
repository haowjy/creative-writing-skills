---
name: scene-blocking
description: |
  Experimental. Load to mock a scene as a flat drawing, or with grey 3D figures in Baku, a headless Blender: check where everyone stands, who can see or reach what, or how a fight, chase, conversation, ambush or reveal plays from different cameras.
metadata:
  type: reference
disable-model-invocation: true
---

# Scene Blocking (Experimental)

Mock a scene with plain colored figures to answer a question about it. The mock
is a test, not artwork: grey shapes are enough to show that a plan doesn't work,
and a finished look hides it.

## Use the Cheapest Level That Answers the Question

1. **Text map:** one or two people, or a simple room. Write zones, facing and
   cover in a note (`/creative-writing-skills:creative-writing-craft`,
   `resources/action-and-blocking.md`). Stop here if it settles the question.
2. **Flat drawing:** one question about sight, reach or distance that a view from
   above or from the side can hold. Use the side view for height: under a wagon,
   over a wall, up on a balcony. List the positions and let
   `node <skill-folder>/scripts/flat.mjs scene.json drawing.svg` test the lines and
   draw them; `--help` gives the format. Trust what it prints over your reading of
   the picture. It needs only Node, not Baku.
3. **3D stills:** sight that depends on height and position at once, where a group
   stands, or what a camera would show. Pick the moments that matter, with a
   labelled plan from above and a few views.
4. **Moving mock:** order, cause, timing, or how the shots cut together.
   Usually 10–30 seconds: mock the turn, not the whole scene.

## Make the Mock

**Build 3D on Astra (OpenAI; `astra` in Meridian) if you can.** It is the model
people report the best Blender results from. If you're running on something else,
spawn the build on Astra where your app lets you choose a subagent's model, or
suggest the author switch before you start. If neither is possible, carry on.
Astra can drift from instructions and break a shot while fixing another, so after
each revision compare every shot with the last sheet, not only the one you changed.

1. **Name the question and the change.** Write what the author wants to find out
   and what is different by the end: who has power, who knows, who is exposed.
2. **Split what the text fixes from what you invent.** List the positions,
   distances and order the source states. Everything else you place is a guess;
   keep that list for the report. A guess you couldn't avoid is often the finding.
3. **Place bodies before cameras.** Distance, height, facing and who blocks whom
   should show the change with no captions. Open `resources/scene-kinds.md` for
   the kind of scene you have.
4. **Give each shot one job.** Put a cause and its result, or a threat and its
   target, in the same frame when the viewer has to connect them.
5. **Build, check, look.** For 3D, open `resources/baku.md`. Clear or explain every
   problem the kit reports, then look at a contact sheet with the start, turn and
   end of every shot.
6. **Get a cold look when the mock carries a decision.** Give someone who hasn't
   read the scene only the video or stills, and ask what happens, who wants what,
   and whether they believe each person's choice. If you can't start another
   agent, say nobody has looked at it cold and give the author those questions.

## Report

- The answer to the question, then the video or stills.
- **Problems in the mock** (you staged it badly) apart from **problems in the
  scene** (the text has the problem and the picture exposed it). Fix the first.
  Bring the second to the author, and leave the prose and the canon alone.
- What you invented.
- What you couldn't judge. Sampled frames don't show whether movement or timing
  feels right, so ask the author to watch it. The figures have no faces, so they
  can't show whether a quiet emotional beat works.

## Resources

- `resources/scene-kinds.md`: what to test, stage and watch for in a fight,
  ambush, conversation, chase, hiding or reveal, and crowd.
- `resources/baku.md`: installing Baku, writing a scene file with the kit
  (`scripts/blockout.js`), rendering, and known traps.
- `resources/blender.md`: opening a mock in Blender, drawing over it, and
  replacing the figures with free models.

To use a mock as the camera and motion guide for a video generator, continue
with `/creative-writing-skills:media-production`, or ask the author to start it if you can't load it.
