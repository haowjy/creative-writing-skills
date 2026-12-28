---
name: screen-and-sound-craft
description: "Experimental. Load when the source or the output is a storyboard, animation, film, video, images, sound, or music: adapting prose to screen or audio, writing prose from a clip or track, or reviewing a cut or mix. Not for prose-only work. To generate media, add `/media-production`."
metadata:
  type: reference
---

# Screen and Sound Craft (Experimental)

First-principles storytelling craft across image, animation, film, sound, and
music, plus bidirectional cross-medium translation. Storytelling is the shared
layer: prose, animation, cinema, and music all turn on arrested expectation,
contrast after a controlled hold, clear attention, and motif transformation.
Only the physical levers of each medium differ.

For tool selection, model guardrails,
API/CLI execution, and deterministic FFmpeg/audio assembly, load
`/creative-writing-skills:media-production`, or ask the author to start it if you can't. To check
positions, cover, and lines of sight as a text map or flat drawing before
anything is drawn or generated, use `/creative-writing-skills:scene-blocking`
the same way (3D mocks need the full plugin in Claude Code).

## Pick the Entry Mode

Identify what the author brought and what they want out, then open only the
matching resources:

- **Story or concept → beats, golden keyframes, and sound plan:** open
  `resources/beats-and-keyframes.md`, then the matching craft resource(s)
  (`resources/visual-and-motion-impact.md`, `resources/music-and-sound-design.md`).
  Inside a fiction project, read the project's canon pages (`/creative-writing-skills:story-memory`)
  first so cast, costumes, props, and locations stay consistent without
  duplicating lore.
- **Video or images → prose (`video → text`):** open
  `resources/cross-medium-translation.md` and `resources/visual-and-motion-impact.md`.
  Extract the dramatic engine (contrast, holds, listener focus, pacing) and
  translate it into lived prose — never literal `"camera pans left"` screenplay
  summary.
- **Audio or music → story (`audio → text`):** open
  `resources/cross-medium-translation.md` and `resources/music-and-sound-design.md`.
  Map the track's energy curve, silence holes, tension/release turns, and motif
  returns into a beat sheet or scene whose rhythm rides the audio.
- **Blind visual/audio craft review:** diagnose a storyboard, animatic, clip,
  or mix cold (without the creator's prompt or intent) against the viewer's
  experience — flagging where hits lack weight, faces look dead, camera moves
  lack motive, or sound fails to bind to picture. Say what you actually
  perceived (playback, sampled frames, a waveform, or notes); don't judge
  motion, sync, or sound you couldn't perceive — list those for the author to
  check.

## Core Invariants Across Mediums

- **Contrast creates intensity.** Uniform loudness, uniform lighting, constant
  80% tension, or even-spaced smooth motion numbs attention. Intensity comes
  from a sharp change in rate, scale, tone, or density after a hold.
- **Attention beats realism.** Viewers do not assemble a full 3D room map or
  audit foley physics; they follow a single attentional thread across cuts and
  weld synchronized sound onto picture as if it came from the image.
- **Order the craft before execution.** Settle the dramatic beat and audio
  spine, choose readable **storytelling keyframes** first, and treat motion and
  effects as what connects and punctuates those keys.

## Resources

Open only what the current task needs:

- `resources/beats-and-keyframes.md`: selecting filmable beats, Mackendrick's
  cut rule, storytelling keys before motion, closure, colorscripts, and
  short-form clip architecture.
- `resources/visual-and-motion-impact.md`: action weight/spacing/hitstop,
  dialogue acting and stillness, mundane intensity levers, and cinematography
  contrast without lens dogma.
- `resources/music-and-sound-design.md`: synchresis, density ceilings, silence
  and edit holes, music-first pacing, expectation/contrastive valence, acoustic
  invariants vs. learned modes, and leitmotif transformation.
- `resources/cross-medium-translation.md`: concrete methods and failure checks
  for `prose → screen/audio`, `video/images → prose`, and `audio/music → story`.
