---
name: media-production
description: |
  Experimental. Load to generate images, video clips, music, SFX, or voice, or to assemble a short — guiding a human across tools or driving installed CLIs/MCPs (Higgsfield, commercial APIs, ComfyUI, FFmpeg). Pair with `/screen-and-sound-craft` for creative planning.
metadata:
  type: reference
disable-model-invocation: true
---

# Media Production (Experimental)

Guided execution workflow and failure-mode guardrails for generating and
assembling visual and audio media.

For a sequence, load `/creative-writing-skills:screen-and-sound-craft` first and settle its beats,
keyframes, and sound plan. If you can't load it yourself, ask the author to
start it. For a single image, voice take, or sound, go from
the pre-spend gate straight to the step that covers it. When no generator CLI
or MCP is installed, walk the author through each step with exact prompts,
reference manifests, and commands they can run themselves.

Generative models are strong interpolators and timbre/texture engines, and
unreliable clocks. Split sequence work into **keyframe design → controlled
generation → deterministic timing and audio assembly**.

## Mandatory Pre-Spend Gate

Before running any paid API, CLI, cloud GPU, or credit-spending generation:

1. Inspect the chosen backend's live model, preset, and voice catalog (plus
   parameter schemas) — **never** guess or hardcode stale IDs.
2. Show the author the shot/asset list, selected backends, estimated credit or
   dollar cost (or say explicitly when no estimate is available), and any
   licensing or content-policy limits that apply.
3. Wait for explicit approval of a spending cap that includes retries. Stop
   and ask again before exceeding it, switching to a paid backend they didn't
   approve, or batching past Keyframe A.

## Production Order for Sequences

### 1. Lock the Audio / Music Spine

Follow the audio order the plan chose; default to audio first:

- **Rhythmic / music-led pieces:** choose or generate the music track and mark
  its beat and drop timestamps before cutting picture. To lock a specific
  **leitmotif, exact BPM, or odd meter (`5/4`, `7/8`)**, draft in symbolic
  **MIDI / ABC** first and feed it as conditioning into a music model (text
  BPM/key prompts are hints, and odd meters are a hard wall for text
  prompting). Verify the rendered track before locking picture.
- **Narrated / dialogue pieces:** generate and measure voice takes **before**
  spending video credits (`python3 <skill-folder>/scripts/impact_assemble.py check-duration <file> --window <sec>` — accepts `75%–100%` of `--window` by default; pass `--min` and `--max` to set tighter bounds). If a take misses its window, rewrite and regenerate the audio — **never time-stretch speech**. Where native-audio video clips drift in voice identity shot-to-shot, route takes through one voice changer or replace with external acting TTS.

### 2. Lock Visual Roster and Keyframe A → Keyframe B

- Build a compact visual roster (style key + recurring character sheets with
  clear face close-ups + key props/locations). When passing 2+ reference
  images, open the prompt with an explicit numbered manifest (`IMAGE
  REFERENCES: image 1 = ...; image 2 = ...`) stating what each controls
  (identity, style, or camera path only).
- Generate and inspect **Keyframe A** (or Clip 01) for style, identity, and
  thumbnail readability **before** batching the rest of the sequence.
- **Manufacture Keyframe B from approved Keyframe A** for start+end frame
  video interpolation:
  - Instruction-only sequential edits drift unedited backgrounds. Use a
    pixel-locking mask where supported, or composite unchanged regions back
    from Keyframe A deterministically.
  - Keep Keyframe B physically reachable from Keyframe A (agreeing object
    states; modest single-shot head turns on flat 2D art) so video models
    animate the transition instead of cross-fading.

### Optional: Mock the Shot in Grey 3D First

When a shot depends on camera movement, positions or timing, mock it with
`/creative-writing-skills:scene-blocking` (or ask the author to start it) and get the movement approved
there, where a retake is free. Check the backend's live docs for whether it takes
a reference video. If it does, send the mock with captions off and tell the model
to keep its camera, positions and timing and ignore its grey look; keyframes and
character sheets supply the look. If it doesn't, use the mock's stills as layout
references for Keyframes A and B.

### 3. Use Video Models as In-Betweeners

- **Delta prompts only:** when passing start (or start+end) frames, describe
  *only what moves or changes* (subject action, camera motive, secondary
  motion) — never redescribe the static frame, and in wide shots omit tiny
  unseen details that trigger unmotivated zoom-ins.
- **Animation vocabulary vs. traps:** naming `"anticipation"`, `"hit stop"`,
  and `"impact frames"` can improve anime fight energy, but never rely on
  models for exact frame counts or clean flash hygiene. On 2D anime, lock 2D
  style explicitly and describe **irregular rhythm** (burst → stop → small
  beat) rather than blindly prompting `"on twos"` (which can freeze motion) or
  `"natural movement"` (which can trigger 3D drift).
- **Chaining long takes:** extract the last clean frame of Clip N as the start
  frame of Clip N+1 and drop the duplicate boundary frame on stitch.
- **Block-aligned edits:** assemble multi-beat pieces in modular blocks so
  revising one beat splices only that slice.

### 4. Deterministic Post-Assembly and Sync

Never rely on raw video diffusion or end-to-end video-to-audio (V2A) models
for frame-accurate timing (use `/creative-writing-skills:screen-and-sound-craft` for target hitstop,
flash, and audio-sync windows):

- **Order of operations:** trim ragged lead-in frames and insert **hitstops
  before placing SFX** (each hold shifts every later timestamp).
- **V2A for ambience only:** end-to-end V2A models lag tight transient sync;
  generate isolated SFX and place impact transients deterministically at exact
  millisecond timestamps.
- **Carve sub-second drops on stems:** separate music stems and cut a clean
  `volume=0` silence window (with short anti-click fades) right before decisive
  hits rather than relying on text prompts.
- **Exact frame timing & flash safety:** inspect takes on a still grid to
  strip stray flashes; splice impact flashes and hitstops deterministically
  and verify total flashes across the finished cut stay well below 3 Hz.
- Run `python3 <skill-folder>/scripts/impact_assemble.py -h` (requires
  `ffmpeg`/`ffprobe`) for local `check-duration`, `hitstop`, `flash`,
  `audio-vacuum`, and `place-sfx` helpers.

## 5. Blind Review Before Shipping

Prefer a **fresh reviewer** (who did not write the prompts) loading
`/creative-writing-skills:screen-and-sound-craft` with **no** prompt or intent; the agent that wrote
the prompts cannot review the output blind. Say what was actually perceived
(playback, sampled frames, a waveform, or notes) and list anything the
reviewer couldn't perceive (motion, sync, or sound) for the author to check.

## Resources and Helpers

- `resources/backends.md`: dated (`Dec 2026`) comparison of commercial video,
  open/ComfyUI, keyframe image, music, SFX/voice, and deterministic audio
  tools, including licensing and retirement traps. Always verify live schemas.
- `scripts/impact_assemble.py`: local Python 3 + FFmpeg CLI for voice-window
  checks, decaying-vibration hitstop, impact flashes, stem silence carving,
  and millisecond-accurate SFX placement.
