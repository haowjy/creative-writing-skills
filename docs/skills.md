← [Creative Writing Skills](../README.md)

# Agents, Skills, and Project Layout

## Agents

Available on Meridian CLI, Claude Code, Grok Build (formerly Cursor), OpenCode, Antigravity, and unified Claude Desktop (see [docs/install.md](install.md) for the full compatibility table; Claude.ai web chat and Codex's native plugin run skills only — install via Meridian CLI to get agents in Codex).

| Agent | Role |
|---|---|
| **muse** | Creative lead for fiction: shapes direction with you, hands drafting and redrafting to `writer`, spawns separate `reader-sim`, `critic`, and `character-sim` passes, and brings you the synthesis |
| **spark** | Lightweight single-chat fiction partner: plans, grounds, drafts, revises, and checks prose inline in one session without spawning subagents |
| **press** | Nonfiction partner for articles, essays, profiles, speeches, explainers, tutorials, reviews, and research pieces: matches who the piece is for and its form, vets sources with saved notes, runs fresh-eyes checks on full drafts, and drafts or revises in your voice |
| **writer** | Drafts or revises prose in a dedicated session (fresh draft, revision, cold redraft from premise without seeing old prose, bridge between scenes, alternate take, or line polish) |
| **critic** | Reviews a draft, premise, outline, or beat sheet across structure, character, voice, prose, continuity, and facts, with notes and margin comments; can be narrowed to one topic or edit level (developmental, line, copy, proof) |
| **reader-sim** | Blind first-time reader: reads a clean prose copy of a fiction or nonfiction draft, bare premise, outline, or beat sheet as one persona and reports moment by moment what worked and what lost them |
| **character-sim** | POV-scoped in-character conversation (voice discovery, relationship testing) and post-draft voice, agency, and knowledge checks |
| **brainstormer** | Explores several distinct story angles in a fresh context with web search enabled (`/brainstorm` + `/story-planning`) |
| **web-researcher** | Web research for primary sources, domain accuracy, and cultural detail (loads `/creative-research` for fiction grounding) |
| **kb-lead** | Records finished prose, research findings, and author choices in `kb/` (loads `/story-memory` for fiction) |

### General helper agents

Four general-purpose helpers ship alongside the writing agents on those hosts:

- **`subagent`** — runs a bounded one-off task, such as invoking a specific skill outside the roles above.
- **`explorer`** — searches across a large project to gather related files and references.
- **`session-miner`** — searches past sessions for earlier decisions or notes.
- **`cold-reader`** — checks notes, outlines, and nonfiction docs for places a first-time reader gets lost.

---

## Skills

Start from the three front-door skills (**`/muse`**, **`/spark`**, **`/press`**) — each pulls in its craft, workflow, and memory companions automatically via Mars cascading skills. Internal craft, workflow, and worker skills set `user-invocable: false` so they stay off the `/` menu on Claude Code, Antigravity, and Meridian Flow (Codex, OpenCode, and Pi ignore `user-invocable: false` and still list them).

### Entry-point skills & writer tools (user-invoked)

| Skill | Purpose |
|---|---|
| **muse** | Full multi-agent fiction studio: delegates drafting to `writer`, spawns proactive `reader-sim`, `critic`, `character-sim`, `web-researcher`, and `kb-lead` passes, and cascades `/story-workflow`, `/draft-separately`, and `/iceberg-theory` |
| **spark** | Lightweight single-chat fiction partner: plans, drafts, revises, and checks inline in one session without spawning subagents |
| **press** | Nonfiction partner across forms: reader jobs, five craft levers, vetted sources, nonfiction AI tells, structure-first revision, and fresh-eyes checks |
| **project-setup** | One-time guided setup: interviews you, collects writing samples, and creates `AGENTS.md`, the `kb/` layout, and style files |
| **style-creator** | Builds and calibrates narrator voice guides (`kb/styles/<voice>.md`), per-character voice sheets (`kb/styles/characters/<name>.md`), and a separate editorial style sheet (`kb/styles/style-sheet.md`) from author-approved samples, with an optional local cadence/repetition stats script *(needs a shell)* |
| **iceberg-theory** | Adds beat-level inline HTML comments, cross-file entity links, and `.context/` working notes; strips clean-read copies (`clean_read.py`); and manages margin comments *(also loaded automatically by `/muse`, `/spark`, and `/press`)* |
| **llm-writing** | Plain words and reader-first discipline for docs, notes, READMEs, PR bodies, and prompts; strips default LLM phrasing *(also loaded automatically by `/press`)* |
| **reader-sim** | Runs a blind first-time reader pass: prepares a clean prose copy and spawns `reader-sim` (or runs `/reader-sim-skill` directly in a clean fresh chat on skills-only hosts) |
| **critic** | Runs an editorial and craft critique across structure, character, voice, prose, continuity, and facts (spawns `critic`, or hands a bundle to a fresh chat on skills-only hosts) |
| **character-sim** | Runs a POV-scoped character conversation or post-draft voice/agency check (spawns `character-sim`, or runs `/character-sim-skill` directly in a fresh POV-safe chat on skills-only hosts) |
| **cold-reader** | Runs a cold read on durable text (docs, READMEs, KB pages, PR bodies, prompts) with a fresh reader who wasn't part of the work |
| **writing-loop** | Runs draft → blind read → critique → repair in a separate draft on any writing artifact, stopping when the remaining decisions are about taste, voice, or direction |

### Internal craft, workflow & worker skills (loaded automatically)

These skills set `user-invocable: false` (hidden from the `/` menu on Claude Code, Antigravity, and Meridian Flow) and load automatically when `/muse`, `/spark`, `/press`, or a specialist agent needs them:

| Skill | Purpose |
|---|---|
| **story-workflow** | Shared fiction lifecycle: direction, grounding research, outlining, drafting, independent checks, stuck-loop moves, and keeping `kb/` in step |
| **draft-separately** | Puts agent-written work in a separate draft until you say yes, while changes you explicitly ask for go straight in |
| **story-memory** | Context scoping, fact extraction, reference writing, `kb/` layout, and persistent issue tracking |
| **writing-principles** | Universal reader-trust, economy, and AI-tells principles across fiction and nonfiction |
| **creative-writing-craft** | Fiction craft shared by writers and critics: reader reward channels, drafting modes, POV and prose, dialogue, scenes and openings, pacing styles, comedy and tonal shifts, action blocking, and genre addenda |
| **story-planning** | Direction, brainstorming, outlining, and story architecture before drafting |
| **worldbuilding** | World design, cultural/socioeconomic defaults, how much lore to explain on the page, who-knows-what boundaries, consequence tests, and offstage faction moves |
| **story-review** | Review method: editorial review, developmental/line/copy/proof edit levels, focused craft critique, continuity, baseline metrics, and reader-signal synthesis |
| **spine-rethink** | Rebuilds a flat or heavily patched premise, arc, or chapter from the ground up: audits the whole draft with a fresh `critic` and blind `reader-sim`, separates what the author wants to keep from inherited fixes, and proposes 2–3 different foundations |
| **creative-research** | Grounding and inspiration research: checks prior notes first, mines real-world history, primary sources, domain mechanics, and comparable works, synthesizes what to borrow or avoid, and saves research separately from story canon |
| **reader-sim-skill** | Blind first-time reader worker method (loaded by `reader-sim` and by `/reader-sim` in fresh skills-only chats) |
| **character-sim-skill** | POV-scoped voice/agency worker method (loaded by `character-sim` and by `/character-sim` in fresh skills-only chats) |
| **shared-dao** | Shared vocabulary (one canonical name per concept): canonical story terms, aliases, and ambiguity resolution |

### Bundled general skills

In addition to the craft skills above, the package bundles general-purpose skills:

**Loaded automatically by `muse` and `spark` when needed:**
- **`brainstorm`** — open an unclear creative space before committing.
- **`grill`** — stress-test a chosen premise, outline, or direction one decision at a time.
- **`swarm`** — fan out parallel passes across angles or files and return one report.
- **`atlas`** — builds a clickable HTML map or visual walkthrough of your cast, factions, timelines, concepts, or research sources that opens in a browser.
- **`research-web`** — web research with saved source notes.
- **`md-validation`** — checks Markdown links and Mermaid diagrams.

**Invoke yourself when needed:**
- **`ai-checker`** *(needs a shell)* — runs a local static AI-cadence detector (MELD, an open-source AI-text scorer) and flags paragraphs and phrases to re-read.
- **`explore-and-engage`**, **`intent-modeling`**, **`knowledge-layers`**, **`qi-layer`**, **`qi-maintenance`** — general workflow skills for clarifying intent, organizing durable docs, and maintaining `AGENTS.md` / `.context/` files.

---

## Experimental Skills

New and lightly tested; may change. None of them start automatically — invoke them with `/<name>` on CLI hosts, or enable them in **Customize** → **Skills** on Claude.ai.

- **`arc-loop`** — plan and rough-draft a whole multi-chapter arc or book quickly. Researches and questions the plan with you first, stops for your approval of a Chapter 1 voice sample, then drafts forward without stopping to polish, logging later continuity fixes and running checkpoints every 3–5 chapters plus a whole-arc audit.
- **`screen-and-sound-craft`** — move a story between media: turn a scene into storyboard beats, key images, and a sound plan; write prose from video, images, or music; or review a cut or mix.
- **`media-production`** — generate images, video clips, music, sound effects, and voices using image, video, and audio tools you have connected (or prompts and steps to run yourself); asks you before any paid job up to a spending limit you set. Its timing and sound-placement script needs a shell, Python 3, and FFmpeg.
- **`scene-blocking`** — mock a scene as a flat drawing or with plain 3D figures as stills or a short video to check positions, sightlines, reach, and camera angles. Needs a shell with Node; the 3D mode also needs [Baku](https://github.com/anomalyco/baku) (headless Blender for agents).

---

## Suggested Project Layout

`project-setup` adapts to whatever layout your project already has. For a new local fiction project, it suggests the layout below (for nonfiction, `press` adapts it with a `sources/` or `research/` folder separate from drafts):

```text
my-story/
├── AGENTS.md              # Project conventions (spoiler-free)
├── manuscript/            # Chapters and manuscript (or chapters/, story/)
├── work/                  # Current drafting effort (managed automatically on Meridian CLI)
│   ├── status.md          # Current-state note
│   ├── outline/
│   ├── drafts/
│   ├── critique-reports/
│   └── brainstorm/
└── kb/                    # Durable knowledge base
    ├── vocab.md           # Project-wide canonical terms
    ├── styles/            # Voice guides and editorial style sheet
    ├── samples/           # Author prose samples
    ├── characters/        # Character state and profiles
    ├── world/             # Locations, lore, systems, who-knows-what
    ├── timeline/          # Chronology
    ├── canon/             # Established facts
    ├── issues/            # Tracked writing problems
    └── atlas/             # Browsable HTML story maps (/atlas)
```
