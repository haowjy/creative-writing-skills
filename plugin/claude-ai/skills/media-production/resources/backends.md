# Media Production Backends (Snapshot: December 2026)

Hot-swappable orientation map across image, video, music, SFX, voice, and
deterministic assembly tools. **Treat model versions, prices, and caps here as
a starting map — verify live schemas, pricing, and licenses before paid runs.**
Entries below come from official late-2026 docs and practitioner reports (not
live side-by-side generations); run a cheap probe before committing a full
project to one backend.

## 1. Still Keyframes & A→B Frame Editing

| Backend | Strengths | Caveats / Access |
|---|---|---|
| **FLUX 3 / 3.1 Image** (+ Klein style LoRA) | Painted mask pixel-locking (vendor-documented); strong 5-edit face retention (real-photo benchmark); clearest documented path for custom painterly/anime style LoRAs. | API + official MCP server; cel/ink style fidelity still needs a project probe. |
| **Nano Banana 3** (Google Gemini Image) | Binary pixel-locking mask (vendor-documented); fast surgical A→B keyframe edits. | API via Gemini / Vertex; Imagen is shut down. |
| **Ideogram 4.6** | `Precise Edit` pixel-locking (vendor-documented); led real-photo 5-edit face retention alongside Seedream 5.5 / FLUX 3. | API + official MCP server. |
| **Seedream 5.5** | Strong multi-edit face/character consistency (real photos); character sheets. | API (BytePlus / aggregators). |
| **GPT-Image-2.6** | Strong general composition, graphic layout, typography, native GIF/SVG. | Mask is a hint rather than a hard pixel lock — composite unchanged regions deterministically; weaker on 5-edit face retention. |
| **Recraft (v4.x)** | Vector marks, controlled palettes, graphic design. | API + official MCP server. |
| **Midjourney V8.2** | Strong aesthetic exploration (`--sref` / `--oref`). | **No public API** (automation barred in terms); manual human-in-the-loop only. |

*License caution:* `Qwen-Image-2.1` is restricted to research/evaluation; check
community weights before commercial use.

## 2. Video Generators (Commercial & Aggregators)

| Backend | Keyframe / Control Surface | Caveats / Traps |
|---|---|---|
| **Higgsfield CLI / MCP** (`@higgsfield/cli`, `mcp.higgsfield.ai/mcp`) | Multi-model router (`Seedance`, `Kling`, `Veo`, `Seed Audio`, `ElevenLabs`, `brain_activity` Virality Predictor) + `Anime Studio` (≤45 s, up to 10 reference images, tempo/frame-rate control). | Query live `higgsfield model list`, `preset list`, `voices list`, and `model get` before running; MCP/CLI deducts credits per run; check frames on a still grid to trim lead-ins and strip stray flashes. |
| **Kling 4.0 / 4.5** | `4.0`: up to **10 keyframes total** (including first & last) + native stereo audio (3–30 s). `4.5`: up to 45 s (first/last only). Motion Control lives on `3.0`/`2.6`. | Earlier `3.0` lip-sync tended to run late (shift vocals earlier if observed). |
| **Seedance 2.5 / 2.6** | First+last frame, references, edit, extend up to 30 s @ 24 fps with native audio. | Docs treat references and start/end frames as **separate task types** and don't say whether one call can mix them; probe before planning on it. Rejects direct real-face uploads. |
| **Grok Imagine Video 1.5** | Pins first, last, and up to **4 mid-frames** with lip-sync (~$0.08/s). | Lite tier lacks multi-keyframe pinning. |
| **Veo 3.1** (Vertex / Gemini) | First+last frame, 4/6/8 s, fixed 24 fps, native sound, asset references. | Fixed 24 fps; no audio input; check regional/language support. |
| **Runway (Gen-4.5 / Act-Two)** | Act-Two gives beat-for-beat webcam acting transfer when face is unobstructed. | Fails when driving face is occluded; dedicated lip-sync overlays generally underperform native acting. |

*Retirements & policy traps:* **OpenAI Sora 2 and the Videos API were removed
on 2026-09-24** with no replacement. **Vidu's** written policy blocks
violence, gore, and blood (avoid for combat action).

## 3. Open-Weights & ComfyUI Video Pipelines

Use open/ComfyUI stacks when you need **per-frame structural control**
(pose/depth/canny), custom 2D anime LoRAs, or zero commercial content-filter
misfires:

- **MiniMax H3** (33B dense, native stereo audio, ≤15 s @ 24 fps) + **Fun
  ControlNet Union** (Canny, Depth, HED, MLSD, Pose, and inpainting in one
  6.8 GB patch). *License trap:* **no free commercial threshold in US, EU, UK,
  or Korea** (requires paid license from $5,000/mo; $20M free tier applies only
  outside those regions).
- **Wan 2.2** (Apache-2.0, ungated): richest ComfyUI ecosystem (VACE, Fun
  Control, First-Last-Frame, 4-step LoRAs). *Control signal rule:* **Depth**
  locks staging/camera (drops faces/clothes); **Pose** locks limbs/hands (drops
  set/body shape); **Canny** locks layout/outlines (drops shading).
- **LTX-2.5** (Jul 2026) / **LTX-2.3**: fast open video; paid license above
  $10M revenue.
- **Economics & determinism:** Cloud 4090 costs vary wildly by resolution/steps
  (cheap 640×640 4-step LoRA drafts vs. full 720p VACE costing more than hosted
  APIs — compare like-for-like). ComfyUI seeds are hints, not universal
  determinism across servers/versions; keep determinism in post-assembly.
  **Mochi** is no longer available; **Hunyuan** excludes EU/UK/KR.

## 4. Music Generators & Symbolic Hybrids

The 2026 control frontier is **editable song plans and symbolic ABC/MIDI
scores**, not pure text prompts:

- **Hybrid (tightest leitmotif & meter control):** Draft melody/chords/meter in
  **MIDI or ABC** (`music21` / `pretty_midi` / MuseScore / FluidSynth) → feed
  into **ACE Music v1 Flash** (ABC score → audio), **YuE2** (ABC score; *note:
  weights are `CC BY-NC 4.0`*), **Suno v6.1** (MIDI upload "follow notes
  exactly"), or **ACE-Step 1.5** (MIT, REST API, audio-to-audio cover). Verify
  odd-meter renders (`5/4`, `7/8`) by ear/MIR — AI renderers may still pull
  toward `4/4`.
- **Plan-driven commercial APIs:**
  - **ElevenLabs Music v2.5** ($0.15/min, hosted MCP, strict `composition_plan`
    section durations ≥3,000 ms, native 2/6-stem separation, video-to-music).
    Audio Reference is style-only, not cover/remix.
  - **Google Lyria 4** ($0.10/song via Gemini API, timestamped song plans,
    stem editing; no Live API, API blocks vocal reference uploads, complex
    time-signature shifts remain a documented limitation).
  - **Mureka** (API + MCP + agent skill; 12-stem WAV+MIDI export).
  - **Stable Audio 3.0** (Stability API + open Small/Medium weights,
    audio-to-audio & inpainting, licensed-data Community License).
  - **Suno v6.1 / Studio 2.1:** strong MIDI + Video Tracks in Premier/web;
    Platform API docs remain login-gated/beta and UMG/Sony suits are ongoing.
- **Avoid for export pipelines:** **Udio** permanently disabled audio, video,
  and stem downloads after its UMG settlement.

## 5. SFX, Voice Acting & Deterministic Audio Stack

- **Isolated SFX (preferred for impacts):** **ElevenLabs SFX v3**
  (`eleven_text_to_sound_v3`; `v2` deprecated Mar 2027). Use V2A models
  (`MMAudio`, `Kling-Foley`, `HunyuanVideo-Foley`) for **ambient beds only**
  (and check weights: `MMAudio` and `ThinkSound` weights are non-commercial;
  `HunyuanVideo-Foley` blocks EU).
- **Expressive voice acting:**
  - **ElevenLabs `eleven_v4`** (Text to Dialogue + timestamps) +
    **`eleven_voice_changer_v2`** (transfers human breath/whisper/timing onto a
    consistent voice).
  - **Fish Audio `drama-3`** (plain-language `[acting briefs]`, `<whisper>`
    tags, `POST /v1/audio/infill` to patch one phrase inside a take).
  - **MiniMax `speech-2.8-hd`** (inline `(breath)`/`(sighs)` interjections and
    `<#0.01#>` pause tags).
  - *Retired:* **Chatterbox TTS** (Aug 2026).
- **Deterministic local audio stack:** `adefossez/demucs` v4.1.0 (not the
  unmaintained `facebookresearch/demucs`) or `python-audio-separator` for
  stems → **`Beat This!`** (avoids `madmom` Python ≥3.10 breakage) + `allin1`
  for beat/segment timestamps → `librosa` onset (where a sound starts), then the loudest sample after it → `ffmpeg`
  (`volume=0` pre-impact mute → `adelay` SFX alignment → `sidechaincompress` →
  `amix normalize=0` → two-pass `loudnorm`).
