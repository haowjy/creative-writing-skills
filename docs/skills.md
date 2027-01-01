← [Creative Writing Skills](../README.md)

# Agents, Skills, and Project Layout

Creative Writing Skills ships specialist agents alongside writing and workflow skills for long-form fiction and nonfiction. **Haven't installed yet? See the [Install guide](install.md)** (native plugins, zero-install [Mars CLI](https://github.com/haowjy/mars-agents), Claude.ai, or [Meridian CLI](https://github.com/haowjy/meridian-cli)).

*(**Agents vs. skills:** an **agent** sets the session's persona, tool permissions, and subagents when you launch it directly; a **skill** is a `/command` you invoke inside any chat. Apps that can't load agents — Claude.ai web chat, Codex's native plugin, or `npx skills` installs — run skills only.)*

## Agents

Available on Meridian CLI, Claude Code, Grok Build (formerly Cursor), OpenCode, Antigravity, and unified Claude Desktop (see [docs/install.md](install.md) for the full compatibility table; Claude.ai web chat and Codex's native plugin run skills only — install via [Mars CLI](install.md#mars-cli-zero-install) or [Meridian CLI](install.md#meridian-cli) to get agents in Codex).

| Agent | Role |
|---|---|
| [**muse**](../agents/muse.md) | Creative lead for fiction: shapes direction with you, hands drafting and redrafting to `writer`, spawns separate `reader-sim`, `critic`, and `character-sim` passes, and brings you the synthesis ([Guide](muse.md)) |
| [**spark**](../agents/spark.md) | Lightweight single-chat fiction partner: plans, grounds, drafts, revises, and checks prose inline in one session without spawning subagents ([Guide](spark.md)) |
| [**press**](../agents/press.md) | Nonfiction partner for articles, essays, profiles, speeches, explainers, tutorials, reviews, and research pieces: matches who the piece is for and its form, vets sources with saved notes, runs fresh-eyes checks on full drafts, and drafts or revises in your voice ([Guide](press.md)) |
| [**writer**](../agents/writer.md) | Drafts or revises prose in a dedicated session (fresh draft, revision, cold redraft from premise without seeing old prose, bridge between scenes, alternate take, or line polish) |
| [**critic**](../agents/critic.md) | Reviews a draft, premise, outline, or beat sheet across structure, character, voice, prose, continuity, and facts, with notes and margin comments; can be narrowed to one topic or edit level (developmental, line, copy, proof) |
| [**reader-sim**](../agents/reader-sim.md) | Blind first-time reader: reads a clean prose copy of a fiction or nonfiction draft, bare premise, outline, or beat sheet as one persona and reports moment by moment what worked and what lost them |
| [**character-sim**](../agents/character-sim.md) | POV-scoped in-character conversation (voice discovery, relationship testing) and post-draft voice, agency, and knowledge checks |
| [**brainstormer**](../agents/brainstormer.md) | Explores several distinct story angles in a fresh context with web search enabled (`/brainstorm` + `/story-planning`) |
| [**web-researcher**](../plugin/claude/agents/web-researcher.md) | Web research for primary sources, domain accuracy, and cultural detail (loads `/creative-research` for fiction grounding) |
| [**sweeper**](../plugin/claude/agents/sweeper.md) | Records finished prose, research findings, and author choices in `kb/` (loads `/story-memory` for fiction) |

### General helper agents

Four general-purpose helpers ship alongside the writing agents on those hosts:

- [**`subagent`**](../plugin/claude/agents/subagent.md) — runs a bounded one-off task, such as invoking a specific skill outside the roles above.
- [**`explorer`**](../plugin/claude/agents/explorer.md) — searches across a large project to gather related files and references.
- [**`session-miner`**](../plugin/claude/agents/session-miner.md) — searches past sessions for earlier decisions or notes.
- [**`cold-reader`**](../plugin/claude/agents/cold-reader.md) — checks notes, outlines, and nonfiction docs for places a first-time reader gets lost.

---

## Skills

Start from the three lead agents (**`muse`**, **`spark`**, **`press`**) or their matching skills (**`/muse`**, **`/spark`**, **`/press`**) — each pulls in its craft, workflow, and memory companions automatically. Internal craft, workflow, and worker skills set `user-invocable: false` so they stay off the `/` menu on Claude Code, Antigravity, and Meridian Flow (Codex, OpenCode, and Pi ignore `user-invocable: false` and still list them).

### Entry-point skills & writer tools (user-invoked)

| Skill | Purpose |
|---|---|
| [**muse**](../skills/muse/SKILL.md) | Full multi-agent fiction studio: delegates drafting to `writer`, spawns proactive `reader-sim`, `critic`, `character-sim`, `web-researcher`, and `sweeper` passes, and loads `/story-workflow` and `/iceberg-method` ([Guide](muse.md)) |
| [**spark**](../skills/spark/SKILL.md) | Lightweight single-chat fiction partner: plans, drafts, revises, and checks inline in one session without spawning subagents ([Guide](spark.md)) |
| [**press**](../skills/press/SKILL.md) | Nonfiction partner across forms: reader jobs, five craft levers, vetted sources, nonfiction AI tells, structure-first revision, and fresh-eyes checks ([Guide](press.md)) |
| [**project-setup**](../skills/project-setup/SKILL.md) | One-time guided setup: interviews you, collects writing samples, and creates `AGENTS.md`, the `kb/` layout, and style files |
| [**style-creator**](../skills/style-creator/SKILL.md) | Builds and calibrates narrator voice guides (`kb/styles/<voice>.md`), per-character voice sheets (`kb/styles/characters/<name>.md`), and a separate editorial style sheet (`kb/styles/style-sheet.md`) from author-approved samples, with an optional local cadence/repetition stats script *(needs a shell)* |
| [**iceberg-method**](../skills/iceberg-method/SKILL.md) | Adds beat-level inline HTML comments, cross-file entity links, and `.context/` working notes; strips clean-read copies (`clean_read.py`); and manages margin comments *(also loaded automatically by `muse`, `spark`, and `press`)* ([Guide](iceberg-method.md)) |
| [**llm-writing**](../plugin/claude/skills/llm-writing/SKILL.md) | Plain words and reader-first discipline for docs, notes, READMEs, PR bodies, and prompts; strips default LLM phrasing *(also loaded automatically by `press`)* |
| [**reader-sim**](../skills/reader-sim/SKILL.md) | Runs a blind first-time reader pass: prepares a clean prose copy and spawns `reader-sim` (or runs `/reader-sim-skill` directly in a clean fresh chat on skills-only hosts) |
| [**critic**](../skills/critic/SKILL.md) | Runs an editorial and craft critique across structure, character, voice, prose, continuity, and facts (spawns `critic`, or hands a bundle to a fresh chat on skills-only hosts) |
| [**character-sim**](../skills/character-sim/SKILL.md) | Runs a POV-scoped character conversation or post-draft voice/agency check (spawns `character-sim`, or runs `/character-sim-skill` directly in a fresh POV-safe chat on skills-only hosts) |
| [**cold-reader**](../plugin/claude/skills/cold-reader/SKILL.md) | Runs a cold read on durable text (docs, READMEs, KB pages, PR bodies, prompts) with a fresh reader who wasn't part of the work |
| [**writing-loop**](../skills/writing-loop/SKILL.md) | Runs draft → blind read → critique → repair in a separate draft on any writing artifact, stopping when the remaining decisions are about taste, voice, or direction ([Guide](writing-loop.md)) |
| [**rethink**](../skills/rethink/SKILL.md) | Domain-agnostic premise check when fixes keep missing or workarounds pile up: writes down the underlying premise, tests what the failures share with fresh eyes, and offers 2–3 genuinely different directions |
| [**creative-research**](../skills/creative-research/SKILL.md) | Grounding and inspiration research: checks prior notes first, mines real-world history, primary sources, domain mechanics, and comparable works, synthesizes what to borrow or avoid, and saves research separately from story canon |

### Internal craft, workflow & worker skills (loaded automatically)

These skills set `user-invocable: false` (hidden from the `/` menu on Claude Code, Antigravity, and Meridian Flow) and load automatically when `muse`, `spark`, `press`, or a specialist agent needs them:

| Skill | Purpose |
|---|---|
| [**story-workflow**](../skills/story-workflow/SKILL.md) | Shared fiction lifecycle: direction, grounding research, outlining, drafting, independent checks, stuck-loop moves, and keeping `kb/` in step |
| [**draft-separately**](../skills/draft-separately/SKILL.md) | Loaded on demand for risky, uncertain, or competing changes to keep them in a separate draft apart from settled pages |
| [**story-memory**](../skills/story-memory/SKILL.md) | Context scoping, fact extraction, reference writing, `kb/` layout, and persistent issue tracking |
| [**writing-principles**](../skills/writing-principles/SKILL.md) | First-principles of reader trust, economy, and fitting style to the page across fiction and nonfiction (`type: principle`) |
| [**llm-writing-habits**](../skills/llm-writing-habits/SKILL.md) | Current-LLM writing habits and consolidated fiction + nonfiction AI tells to counter when drafting, revising, or critiquing (`type: method`) |
| [**creative-writing-craft**](../skills/creative-writing-craft/SKILL.md) | Fiction and narrative craft shared by writers and critics: dominant and foregrounding, allusion/lateral borrowing, POV and prose (`skaz`, `ostranenie`, unreliable framing), dialogue (`double-voiced`), scenes and openings, pacing styles, comedy and tonal shifts, action blocking, and genre addenda (`type: reference`) |
| [**nonfiction-craft**](../skills/nonfiction-craft/SKILL.md) | Nonfiction craft shared by `press`, `writer`, and `critic` across blogs, essays, research writeups, explainers, tutorials, docs, READMEs, profiles, speeches, and reviews (`type: reference`) |
| [**writer-skill**](../skills/writer-skill/SKILL.md) | Medium-neutral prose-drafting worker method (loaded by `writer` and available to inline drafting via `/story-workflow`): passage ownership, `<medium>-craft` loading, POV/canon/source boundaries, and production modes (`type: method`) |
| [**story-planning**](../skills/story-planning/SKILL.md) | Direction, brainstorming, outlining, and story architecture before drafting |
| [**worldbuilding**](../skills/worldbuilding/SKILL.md) | World design, cultural/socioeconomic defaults, how much lore to explain on the page, who-knows-what boundaries, consequence tests, and offstage faction moves |
| [**story-review**](../skills/story-review/SKILL.md) | Review method: editorial review, developmental/line/copy/proof edit levels, focused craft critique, continuity, baseline metrics, and reader-signal synthesis |
| [**reader-sim-skill**](../skills/reader-sim-skill/SKILL.md) | Blind first-time reader worker method (loaded by `reader-sim` and by `/reader-sim` in fresh skills-only chats) |
| [**character-sim-skill**](../skills/character-sim-skill/SKILL.md) | POV-scoped voice/agency worker method (loaded by `character-sim` and by `/character-sim` in fresh skills-only chats) |
| [**shared-dao**](../plugin/claude/skills/shared-dao/SKILL.md) | Shared vocabulary (one canonical name per concept): canonical story terms, aliases, and ambiguity resolution |

### Bundled general skills

In addition to the craft skills above, the package bundles general-purpose skills from [`meridian-base`](https://github.com/haowjy/meridian-base) and [`ai-checker`](https://github.com/haowjy/ai-checker):

**Invoke yourself (also loaded by lead agents when needed):**
- [**`brainstorm`**](../plugin/claude/skills/brainstorm/SKILL.md) — open an unclear creative space before committing.
- [**`grill`**](../plugin/claude/skills/grill/SKILL.md) — stress-test a chosen premise, outline, or direction one decision at a time.
- [**`first-principles`**](../plugin/claude/skills/first-principles/SKILL.md) — question inherited framing, separate verified facts from assumptions, and reset a stalled piece.
- [**`swarm`**](../plugin/claude/skills/swarm/SKILL.md) — fan out parallel passes across angles, models, or files and return one report *(available to `muse`, not `spark`)*.
- [**`atlas`**](../plugin/claude/skills/atlas/SKILL.md) — builds a clickable HTML map or visual walkthrough of your cast, factions, timelines, concepts, or research sources that opens in a browser.
- [**`ai-checker`**](../plugin/claude/skills/ai-checker/SKILL.md) *(needs a shell)* — runs a local static AI-cadence detector ([MELD](https://huggingface.co/odeveloper/meld), an open-source AI-text scorer) and flags paragraphs and phrases to reread.
- [**`sweeper`**](../plugin/claude/skills/sweeper/SKILL.md) — spawns `sweeper` to record finished chapters, canon, or research into `kb/`, or sweep stale notes.
- [**`correct`**](../plugin/claude/skills/correct/SKILL.md) — diagnose why an agent misbehaved or kept making a mistake across instructions and skills.
- [**`handoff`**](../plugin/claude/skills/handoff/SKILL.md) — write a clean opening brief to hand work to a fresh session.

**Loaded automatically when needed (`user-invocable: false`):**
- [**`research-web`**](../plugin/claude/skills/research-web/SKILL.md) — web research with saved source notes.
- [**`md-validation`**](../plugin/claude/skills/md-validation/SKILL.md) — checks Markdown links and Mermaid diagrams.
- [**`explore-and-engage`**](../plugin/claude/skills/explore-and-engage/SKILL.md), [**`intent-modeling`**](../plugin/claude/skills/intent-modeling/SKILL.md), [**`knowledge-layers`**](../plugin/claude/skills/knowledge-layers/SKILL.md), [**`qi-layer`**](../plugin/claude/skills/qi-layer/SKILL.md), [**`qi-maintenance`**](../plugin/claude/skills/qi-maintenance/SKILL.md) — general workflow skills for clarifying intent, organizing durable docs, and maintaining `AGENTS.md` / `.context/` files.

---

## Experimental Skills

New and lightly tested; may change. None of them start automatically — invoke them with `/<name>` on CLI hosts, or enable them in **Customize** → **Skills** on Claude.ai (via the [full plugin](install.md#claudeai)).

- [**`arc-loop`**](../skills/arc-loop/SKILL.md) — plan and rough-draft a whole multi-chapter arc or book quickly. Researches and questions the plan with you first, stops for your approval of a Chapter 1 voice sample, then drafts forward without stopping to polish, logging later continuity fixes and running checkpoints every 3–5 chapters plus a whole-arc audit.
- [**`screen-and-sound-craft`**](../skills/screen-and-sound-craft/SKILL.md) — move a story between media: turn a scene into storyboard beats, key images, and a sound plan; write prose from video, images, or music; or review a cut or mix.
- [**`media-production`**](../skills/media-production/SKILL.md) — generate images, video clips, music, sound effects, and voices using image, video, and audio tools you have connected (or prompts and steps to run yourself); asks you before any paid job up to a spending limit you set. Its timing and sound-placement script needs a shell, Python 3, and FFmpeg.
- [**`scene-blocking`**](../skills/scene-blocking/SKILL.md) — mock a scene as a flat drawing or with plain 3D figures as stills or a short video to check positions, sightlines, reach, and camera angles. Needs a shell with Node; the 3D mode also needs [Baku](https://github.com/anomalyco/baku) (headless Blender for agents).

---

## Suggested Project Layout

`/project-setup` adapts to whatever layout your project already has. For a new local fiction project, it suggests the layout below (for nonfiction, `press` adapts it with a `sources/` or `research/` folder separate from drafts):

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
