# Creative Writing Skills

[![CI](https://github.com/haowjy/creative-writing-skills/actions/workflows/ci.yml/badge.svg)](https://github.com/haowjy/creative-writing-skills/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)

Write fiction and nonfiction with AI that keeps your voice, tracks your continuity and sources, and gets better the more you use it. For fiction, `muse` is your delegating creative lead (and `spark` is the solo-drafting partner that writes prose inline while still spawning clean-context checks); for articles, essays, and research pieces, `press` keeps sourced research separate from drafts. Where your app runs agents, specialists take drafting, critique, blind reader reaction, and knowledge-base passes in sessions of their own.

> Dedicated writing app built around these skills (or your own): **[Meridian Flow](https://www.meridian-flow.com)** *(coming soon)*.

**What you get:**
- **Brainstorm without committing**: explore plot options, character arcs, and world mechanics before deciding anything
- **Write in your voice**: use `/style-creator` to build narrator voice guides, per-character voice sheets, and a book style sheet from your own prose samples, then draft new scenes that match
- **Catch your own mistakes**: structured critique, continuity checks, and simulated reader reactions
- **Keep everything in sync**: a knowledge base of characters, canon and timeline that updates as your story evolves

## Experimental

These are new and may change. All four are skills that agents won't start on their own: type `/` and the name, or turn the skill on in a chat app.

- **`screen-and-sound-craft`**: move a story between media. Turn a scene into storyboard beats, key images and a sound plan; write prose from a video, images or a piece of music; or get a review of a cut or mix. New for v0.17.0, and not yet tried on a real project.
- **`media-production`**: make the images, video clips, music, sound effects and voices. It uses the generators you have connected, or gives you the prompts and steps to run yourself, and asks you to approve a spending limit before any paid job. Its timing and sound-placement script needs a shell, Python 3 and FFmpeg. New for v0.17.0, and not yet tried on a real project.
- **`scene-blocking`**: mock a scene as a flat drawing, or with plain 3D figures as stills or a short video. See where everyone stands, check who can see or reach what, and try a fight, chase or conversation from different cameras. It needs a shell with Node; the 3D part also needs [Baku](https://github.com/anomalyco/baku), a free tool that runs Blender for agents. New for v0.17.1. Tried on two parts of one fight scene so far.
- **`arc-loop`**: plan and draft a whole multi-chapter arc or book quickly. It researches and questions the plan with you first, then stops for your call on a Chapter 1 voice pilot. After that it drafts forward without going back to polish, with regular checkpoints and a review of the whole arc at the end.

## Quick Start

1. **Install** for your app: [Claude.ai](#claudeai), [Claude Code or Cowork](#claude-code-and-cowork), [Codex, Cursor, OpenCode or Grok](#codex-cursor-opencode-and-grok), [Antigravity](#antigravity), or [Meridian / Meridian Flow](#advanced-meridian--meridian-flow).
2. **Run project setup once, before you write anything.** Muse never starts it for you:

   | App | Run |
   |---|---|
   | Claude.ai / Claude Desktop chat | turn on `project-setup` and ask it to set up your project |
   | Cowork | run `project-setup` from the plugin in your project folder |
   | Claude Code | `/creative-writing-skills:project-setup` |
   | Codex, Cursor, OpenCode, Grok, Antigravity | the `project-setup` skill |
   | [Meridian Flow](#advanced-meridian--meridian-flow) | built-in workspace onboarding runs automatically (run `project-setup` later to add `kb/styles/` or conventions) |

   It runs a short onboarding pass, collects writing samples, and sets up your `AGENTS.md` (the project's conventions), a knowledge base (`kb`, yours if you have one, or a suggested layout), and your first style files. Everything later sessions do reads those, so skipping this step makes agents guess your conventions.
3. **Start writing:**
   - **Skill-only apps** (Claude.ai, Claude Desktop chat, Codex, OpenCode): turn on `creative-writing-muse` for fiction or `press` for nonfiction.
   - **Agent-capable apps** ([Meridian Flow / Meridian CLI](#advanced-meridian--meridian-flow), Claude Code, Cowork, Cursor, Grok, Antigravity): start `muse` (delegating fiction lead), `spark` (solo-drafting fiction), or `press` (nonfiction)—for example `claude --agent creative-writing-skills:muse` in Claude Code or `agy --agent muse` in Antigravity.

## Skills Worth Trying

Muse draws on most skills on its own, but a few are worth asking for by name:

- **`writing-loop`** — hand off any writing artifact (a chapter, outline, beat sheet, premise, world/character doc, or nonfiction draft) for an autonomous produce-review-revise loop: states its plan and starts immediately, stress-testing against blind readers and critics until the calls left are taste, voice, and direction.
- **`worldbuilding`** — agree upfront on how much world mechanics to explain and whether attitudes stay period-true or modern, ground cultures and classes in concrete daily realities instead of vague labels, track who knows what in `common-knowledge.md`, test consequences, and sketch offstage faction moves.
- **`atlas`** — ask for a clickable HTML map or visual walkthrough of your cast, faction relationships, timelines, or story arcs; opens straight in a browser with interactive graphs, timelines, and cards.
- **`ai-checker`** *(needs a shell)* — check whether a draft reads as AI-written and flag specific paragraphs and phrases to re-read.
- **`brainstorm`** — open an unclear creative space before committing: pulls your raw sparks first, diverges past obvious defaults, stress-tests premises for reality (scrapping broken ones instead of patching), and shortlists for spark before feasibility.
- **`grill`** — stress-test a chosen premise, outline, or arc direction before drafting: zooms out to what the story is for, then walks through open decisions one by one.
- **`style-creator`** — build, calibrate, and refresh narrator voice guides, per-character voice sheets, and a book style sheet (`kb/styles/`) from your own prose samples, with an optional local stats check (`style_stats.py`) when a shell is available.
- **`character-sim`** — talk directly to a character in voice to discover how they speak, pressure-test a relationship, or check whether a drafted scene kept them in voice and in character.
- **`reader-sim`** — drop a clean draft on a first-time reader persona who knows only what is on the page so far, for moment-by-moment reactions instead of a craft critique.
- **`creative-research`** — shift into grounding and inspiration research: check prior project research, mine real-world events, primary sources, legends, domain mechanics, and other books/media (directly or via parallel `web-researcher`s), synthesize what to borrow/avoid/drop, and save durably apart from canon.
- **`spine-rethink`** — step out of polishing or patching when a story stays flat after revision or lore excuses keep piling up: inspect the whole stack with a fresh high-level `critic` and blind `reader-sim`, separate author bedrock from inherited scaffolding, and bring 2–3 genuinely different foundations (simplify in place vs. destroy to create).

## New for v0.18

- **Dedicated `/style-creator` skill (try it first when dialing in voice):** ask `muse`, `spark`, or `press` to run `/style-creator` on your own prose samples to build a compact narrator voice guide (`kb/styles/<voice>.md`), per-character voice sheets (`kb/styles/characters/<name>.md`), and a separate editorial style sheet (`kb/styles/style-sheet.md`) so copyediting never flattens deliberate voice. Calibrates from your real edits (no LLM *"sounds like X?"* judges) and ships a local cadence/voice-bleed checker (`scripts/style_stats.py`) where a shell is available.
- **POV-grounded `character-sim` and post-draft voice/agency checks:** `character-sim` now receives POV-safe story-note files by path (including the character's own secrets; excerpting only pages with plans or facts they don't know yet), gets `read: prose` in Meridian Flow so drafted chapters can be passed by path without leaking inline notes, and runs by default on substantial drafts with a key character turn or maintained `*-memory.md` entries to flag out-of-voice, plot-forced, or knowledge/memory breaks (reply-only, never written into memory files).
- **Summaries-first long-story memory:** `reader-sim` and `character-sim` frame memory entries as summaries for their own future selves (with closed-arc rollups for characters too), `reader-sim` flags clashes with what it remembers from earlier, folder `AGENTS.md` routes to chapter/arc catch-up summaries and `.context/*-memory.md`, and leads/writers work from summaries first on later parts using `#heading` and `<path#:~:text=exact phrase>` quote anchors instead of loading whole older chapters.

For earlier releases (`v0.17`, `v0.16`, and before), see [CHANGELOG.md](CHANGELOG.md).

## Deprecated and Removed

Changes since v0.14 that may affect an older setup. If your `AGENTS.md` or your own agents mention anything here, switch to the replacement.

| Name | Status | Use instead |
|---|---|---|
| `outliner` agent | Deprecated in v0.14, removed in v0.17.13 | `muse`/`spark` directly, or `subagent` with `/story-planning` |
| `continuity-checker` agent | Deprecated in v0.14, removed in v0.17.13 | `critic`, asked for a continuity pass, with `/shared-dao` |
| `style-creator` agent | Deprecated in v0.14, removed in v0.17.13 | `muse`/`spark`/`press`, or `subagent`, with `/style-creator` |
| `creative-researcher` agent | Deprecated in v0.15, removed in v0.17.13 | `web-researcher` with `/creative-research` |
| `writing-staffing` skill | Removed in v0.14 | Nothing to load: each agent's description says how to brief it, and `/story-memory` covers what each one may know |

## Installation

### Claude.ai

`creative-writing-muse` turns an ordinary Claude chat into a creative writing partner. Turn it on, tell it what you're working on, and it carries you from first idea to finished draft in one conversation: talking through ideas, drafting scenes in your voice, flagging what isn't working, and revising. The other skills (prose, scene craft, critique, structure) are the craft knowledge it draws on; you don't have to invoke them yourself.

First, add the skills to claude.ai. Pick one:

- **Add the marketplace (easiest):** in the sidebar, **Customize** → **Personal plugins** → **+** → **Create plugins** → **Add marketplace** → **Add from repository**, enter `haowjy/creative-writing-skills`, and click **Sync**.

  ![Adding the marketplace in claude.ai: the plugins icon and + in the sidebar, with the repository entered in the Add marketplace dialog](docs/images/claudeai-add-marketplace.png)
- **Upload one plugin zip:** download `creative-writing-skills-plugin.zip` from the [latest release](https://github.com/haowjy/creative-writing-skills/releases/latest), then **Customize** → **Personal plugins** → **"+"** → **Upload plugin**.
- **Upload individual skills:** download the `.skill` files from the same release, then **Customize** → **Skills** → **"+"** → **Upload skill** for each one.

Then start a chat, turn on **`creative-writing-muse`**, and describe what you want to write; it leads from there. Adding skills one at a time instead? Start with **creative-writing-muse** and **story-workflow**, which holds muse's method, then **writing-principles**, **draft-separately**, **iceberg-theory**, **creative-writing-craft**, **story-planning**, **worldbuilding**, **story-review**, and **story-memory**.

Run **`project-setup`** once before writing. On claude.ai it gives you the `AGENTS.md`, kb layout, and style guidance as text to save in your project.

The plugin's agents show up grayed out in a claude.ai chat: chat runs skills only, so muse runs every pass itself, in one conversation.

> Want to build the files yourself? Clone the repo and run `python3 scripts/create_skill_zips.py` (individual `.skill` files) or `python3 scripts/create_plugin_zip.py` (single plugin zip) to regenerate them in `zips/`. Both package the committed `plugin/claude` tree.

### Claude Code and Cowork

Claude Code and Cowork use the same plugin, and both run the agents.

Limitations in Claude Code (compared to Meridian): agents do not inherit blocks on risky shell commands such as `git reset --hard`.

**Claude Code**: add the marketplace and install:

```bash
/plugin marketplace add haowjy/creative-writing-skills
/plugin install creative-writing-skills@creative-writing-skills
```

**Cowork**: in the sidebar, **Customize** → **Personal plugins** → **+** → **Create plugins** → **Add marketplace** → **Add from repository**, enter `haowjy/creative-writing-skills`, then install the **creative-writing-skills** plugin.

Run the one-time project setup to set up your `AGENTS.md`, knowledge base, and style files:

```
/creative-writing-skills:project-setup
```

Then start writing with muse. **Claude Code**: start a session with muse as your agent:

```bash
claude --agent creative-writing-skills:muse
```

**Cowork**: turn on **creative-writing-muse** and describe the project; muse hands work to the other agents from there.

### Codex, Cursor, OpenCode and Grok

The plugin builds for these too. Codex and OpenCode load the skills but not the agents, so turn on `creative-writing-muse` and work in one session; Cursor and Grok load both.

Limitations in OpenCode (compared to Meridian): the model can start `project-setup`, `creative-writing-muse`, `writing-loop`, or `arc-loop` on its own.

```bash
# Codex
codex plugin marketplace add haowjy/creative-writing-skills
codex plugin add creative-writing-skills@creative-writing-skills

# Cursor: then install the plugin from Cursor's Customize UI
agent plugin marketplace add https://github.com/haowjy/creative-writing-skills

# OpenCode
opencode plugin add git+https://github.com/haowjy/creative-writing-skills.git

# Grok
grok plugin marketplace add https://github.com/haowjy/creative-writing-skills
grok plugin install creative-writing-skills --trust
```

### Antigravity

Antigravity loads both the skills and the agents:

```bash
agy plugin install https://github.com/haowjy/creative-writing-skills/tree/main/plugin/agy
```

Limitations in Antigravity (compared to Meridian):

- **Models and effort.** Agents run on your session's model and effort: Antigravity agent files only take the tiers `pro`, `flash` and `flash_lite`, which map to fixed models ([google-antigravity/antigravity-cli#1496](https://github.com/google-antigravity/antigravity-cli/issues/1496)).
- **User-only skills.** The model can start `project-setup`, `creative-writing-muse`, `writing-loop`, or `arc-loop` on its own.
- **Blocks on risky shell commands** such as `git reset --hard`.

## How It Works

Muse talks, plans and drafts with you, and decides what to do with every draft and critique. Where agents run, it delegates passes that need a fresh context, POV isolation, or independent review to specialists in their own sessions; where they don't, it runs the checks the task calls for itself in separate passes (flagging where a single chat cannot provide a blind read).

```mermaid
flowchart TB
    You([You]) --> M[muse]

    M --> Explore
    M --> Draft
    M --> Maintain

    subgraph Explore ["Explore & Plan"]
        direction LR
        P[brainstormer] ~~~ CS[character-sim]
        CS ~~~ CRES[web-researcher + /creative-research]
    end

    subgraph Draft ["Draft & Revise"]
        direction TB
        W[writer] --> CR[critic]
        CR -->|findings or editorial memo| W
        M -.->|pivotal scenes| RS[reader-sim]
    end

    subgraph Maintain ["Knowledge"]
        direction LR
        KL[kb-lead]
        SA[style analysis via /creative-writing-craft]
    end

    Explore -->|direction confirmed| Draft
    Draft -->|decisions & facts| Maintain
    Maintain -.->|context for next session| Explore
```

**Explore:** brainstorm options from several angles, talk to your characters to find their voices, and outline once a direction is chosen.

**Draft & Revise:** `muse` is your delegating story lead: it shapes direction with you, hands scene and chapter drafting, redrafting, and parallel takes to `writer` by default (while `spark` drafts and revises prose inline itself), shows you each draft or revision, and waits for your call on taste, direction, and canon before the next one. Both proactively spawn clean-context checks—blind `reader-sim` on bare pitches, beat sheets, outlines, and clean drafts, `critic` for structure, practicality, voice, or continuity, and `character-sim` for voice and motive tests—telling you in a line what ran and folding the synthesis into what they show you without chaining silent rewrite loops. Turn on `writing-loop` on any chapter, outline, beat sheet, premise, or doc to have the lead state its plan and run drafting/revision, blind reading, critique, and repair immediately until the calls left are taste, proportion, canon, or direction.

**Knowledge:** when you accept a chapter or revision or decide something, `muse` or `spark` updates the kb directly (or through `kb-lead` for multi-page KB updates). Loops, rewrites, and new story pages happen in a separate draft, so your own pages change only when you say yes. Style files capture your voice from prose samples. The kb grows with the project, so every later session starts with accurate context.

For the cognitive-science, publishing, and empirical-LLM rationale behind these roles, information boundaries (such as keeping plot secrets away from limited-POV drafters), and workflows, see [docs/architecture.md](docs/architecture.md) and [docs/research.md](docs/research.md).

## Agents

Meridian Flow, Meridian CLI, Claude Code, Cowork, Cursor, Grok, and Antigravity run these. Elsewhere turn on `creative-writing-muse` (fiction) or `press` (nonfiction) and run the checks the task calls for in one conversation (without true blind-read or POV isolation inside a single chat).

| Agent | Role |
|---|---|
| **muse** | Author-facing creative lead for story work: shapes direction with you, delegates drafting, redrafting, and parallel takes to `writer` by default, proactively spawns blind readers, critics, and character sims, and owns the synthesis |
| **spark** | Solo-drafting creative partner: plans, matches your voice, drafts, and revises prose inline while spawning clean-context checks (`reader-sim`, `critic`, `character-sim`, `web-researcher`, `kb-lead`, and cold-redraft `writer`) when needed |
| **press** | Author-facing nonfiction partner for articles, essays, profiles, speeches, explainers, tutorials, reviews, and research pieces: matches the reader's job and form, vets sources with saved notes, runs fresh-eyes checks on full drafts, drafts or revises plainly in your voice, and runs `/writing-loop` when invoked |
| **writer** | Production prose in one mode (fresh draft, revision, cold redraft, bridge, alternate take, line polish) for passes that need their own session |
| **critic** | Critic of a draft, premise, outline, or beat sheet: structure, character, voice, prose, continuity, and facts, one topic at a time, with notes and margin comments. Can be narrowed to one topic or edit level (developmental, line edit, copyedit, proofreading) |
| **reader-sim** | Blind critic strictly from the reader's point of view: reads a fiction or nonfiction draft, bare premise, outline, or beat sheet as one persona and reports moment by moment what worked and what lost them |
| **character-sim** | POV-scoped in-character conversation (voice discovery, relationship testing) and post-draft voice, agency, and knowledge/memory checks |
| **brainstormer** | Optional parallel divergent-angle explorer (fresh context, `/brainstorm` + `/story-planning`, web search enabled) |
| **web-researcher** | Web research for primary sources, domain accuracy, and cultural detail (tell it to load `/creative-research` for fiction grounding) |
| **kb-lead** | Records accepted prose, research findings, and the author's choices in the kb; loads `/story-memory` for fiction |

Four general-purpose helpers ship with them for the work around the writing: `explorer` finds what's related in a large project, `session-miner` finds where past sessions discuss a question, `cold-reader` checks notes and docs for what a reader who wasn't there cannot follow, and `subagent` takes a bounded task none of the others fit.

## Skills

| Skill | Purpose |
|---|---|
| **creative-writing-muse** | The `muse` lead method: shapes direction, delegates drafting and redrafting to `writer`, proactively runs blind readers, critics, and character sims, and falls back to single-chat drafting on skill-only hosts |
| **spark** | The `spark` solo-drafting method: drafts and revises prose inline while spawning clean-context specialists (preferring faster, less expensive listed models) |
| **creative-writing-craft** | Fiction craft shared by writers and critics: reader reward channels, production modes (fresh draft, revision, cold redraft, bridge, alternate take, line polish), POV and prose, dialogue, scenes and openings, pacing styles, comedy and tonal shifts, action blocking, and genre addenda |
| **style-creator** | Build, calibrate, and maintain narrator voice guides (`kb/styles/<voice>.md`), per-character voice sheets (`kb/styles/characters/<name>.md`), and a separate editorial style sheet (`kb/styles/style-sheet.md`) from author-approved samples, with optional local cadence and voice-bleed stats (`scripts/style_stats.py`) |
| **writing-principles** | Universal reader-trust, economy, and AI-tells principles across fiction and nonfiction, with `resources/ai-tells.md` (nonfiction tells live in `/press`; craft/study bibliography lives in repo-only `docs/research.md`) |
| **story-planning** | Direction, brainstorming, outlining, and story architecture before pages exist |
| **worldbuilding** | World design, cultural and socioeconomic prior assumptions, explication and values contracts, who-knows-what boundaries (`resources/common-knowledge.md`), consequence tests, and offstage faction moves |
| **story-review** | Review method only: editorial review, developmental/line/copy/proof edit levels, focused craft critique (judging against `/creative-writing-craft` and `/writing-principles`), continuity, baseline metrics, and reader-signal synthesis |
| **spine-rethink** | Mode-shift for tearing down and rebuilding a flat or heavily patched premise, arc, or chapter's spine: inspects the whole stack with a fresh high-level `critic` and blind `reader-sim`, separates author bedrock from inherited scaffolding, and brings 2–3 genuinely different foundations (simplify in place vs. destroy to create) |
| **draft-separately** | Keeps the agent's own work in a separate draft until you say yes, while changes you ask for go straight in |
| **iceberg-theory** | Inline comments on outline beats, draft beats, and load-bearing/fragile paragraphs, progressive-disclosure links across prose and notes (stripped on clean reads), `.context/` working notes, clean reads, and margin comments for critique and author calls |
| **story-memory** | Context, fact extraction, reference writing, kb layout, and persistent issue tracking |
| **story-workflow** | The shared story lifecycle: brainstorming and setting direction, producing drafts, raising problems unasked, showing each draft for your call, proactively spawning clean-context checks on premises, outlines, and drafts, keeping the kb in step with each draft, and handing off to `/writing-loop`, `/arc-loop`, or `/swarm` |
| **writing-loop** | Human-invoked autonomous produce-review-revise loop on any writing artifact (chapter, outline, beat sheet, premise, world/character doc, or nonfiction draft): states its plan and starts immediately, runs blind `reader-sim` and `critic`/`cold-reader` passes, repairs objective defects, and stops at taste, canon/direction calls, or the round cap |
| **arc-loop** | *(Experimental)* Human-invoked multi-chapter zero-draft sprint: parallel planning and research (`/swarm`) + deep `/grill`, mandatory Chapter 1 voice pilot, one `writer` pass per chapter (noting later continuity retcons in a log instead of stopping to rewrite earlier chapters), checkpoints every 3 to 5 chapters, and a whole-arc audit |
| **reader-sim** | Blind first-time reader simulation from a specified persona (`resources/fiction.md` and `resources/nonfiction.md`) |
| **character-sim** | POV-scoped in-character voice, relationship testing, and post-draft voice/agency/memory checks |
| **creative-research** | Mode-shift for grounding and inspiration research: checks prior research first, mines real-world events, primary sources, legends, domain mechanics, and other books/media (directly or via parallel `web-researcher`s), synthesizes borrow/don't-copy/done-to-death + contradictions, and files durably apart from canon |
| **project-setup** | One-time guided setup (you start it): interviews you, then creates `AGENTS.md`, the kb layout, and style files |
| **llm-writing** | Plain words and reader-first discipline for notes, briefs and reports; strips default LLM phrasing |
| **press** | Nonfiction partner method and craft across forms (articles, essays, profiles, speeches, explainers, tutorials, reviews, research): reader jobs, five craft levers, vetted sources, nonfiction AI tells, structure-first revision, and fresh-eyes checks |
| **screen-and-sound-craft** | *(Experimental)* Visual, animation, film, sound, and music storytelling craft plus cross-medium translation (prose → beats/keyframes/sound, video/images → prose, audio/music → story) |
| **media-production** | *(Experimental)* Guided media generation workflow and guardrails (pre-spend approval gate, audio-first timing, Keyframe A→B locking, video-as-in-betweener, deterministic FFmpeg post-assembly, and backend references) |
| **scene-blocking** | *(Experimental)* Mocks of a scene, as a flat drawing or in gray 3D with Baku (headless Blender): positions, sightlines, reach, camera angles and timing |
| **shared-dao** | Shared vocabulary: canonical story terms, aliases, and ambiguity resolution |

The plugin also ships general skills. `muse` and `spark` load `brainstorm`, `grill`, `swarm`, `atlas`, `research-web`, `writing-sync`, and `md-validation` when needed. Start the others yourself with `/<name>`: `explore-and-engage`, `intent-modeling`, `knowledge-layers`, and `qi-layer` and `qi-maintenance` (writing and maintaining `AGENTS.md`). `writing-sync` syncs chosen files to Google Docs for reading and brings edits back, and `ai-checker` runs an optional static AI-cadence check (using MELD, a local open-source AI-text detector, by default); both need a shell to run their scripts.

## Suggested Project Layout

`project-setup` follows the layout your project already has (and skips `work/` in Meridian Flow or meridian-cli, which manage scratch/work space automatically). For a new local fiction project, it suggests something like this:

```text
my-story/
├── AGENTS.md              # Project conventions (spoiler-free; created by project-setup)
├── manuscript/            # Chapters and manuscript (or chapters/, story/)
├── work/                  # Current drafting effort (skip in Flow / meridian-cli)
│   ├── status.md          # Current-state note
│   ├── outline/
│   ├── drafts/
│   ├── critique-reports/
│   └── brainstorm/
└── kb/                    # Durable knowledge base
    ├── vocab.md           # Project-wide canonical terms
    ├── styles/            # Voice reference files
    ├── samples/           # Author prose samples
    ├── characters/        # Character state and profiles
    ├── world/             # Locations, lore, systems
    ├── timeline/          # Chronology
    ├── canon/             # Established facts
    ├── issues/            # Tracked writing problems
    └── atlas/             # Browsable HTML story maps (/atlas)
```

## Compatibility

| Feature | Claude.ai / Desktop chat | Claude Code / Cowork | Cursor / Grok / Antigravity | Codex / OpenCode | Meridian CLI / Flow |
|---|:---:|:---:|:---:|:---:|:---:|
| Skills | Marketplace or upload | Yes | Yes | Yes | Yes |
| Agents | No (grayed out in chat) | Yes | Yes | No | Yes |
| Specialist passes on another provider's model | No | No | No | No | Yes |
| Auto-stripped drafting notes on review & managed scratch | No | No | No | No | Flow (scratch in CLI too) |
| Project setup | Text to save | Writes files | Writes files | Writes files | Writes files (UI onboarding in Flow) |

## Advanced: Meridian & Meridian Flow

[Meridian](https://github.com/haowjy/meridian-cli) is a command-line orchestrator that lets agents across Claude Code, Codex, OpenCode, Cursor, Antigravity, and Pi (the Pi coding agent) start each other and route lanes across different model providers (for example, sending a high-stakes critique to two model families whose blind spots differ). **[Meridian Flow](https://www.meridian-flow.com)** *(coming soon)* builds on the same package in a dedicated writing Space with built-in UI onboarding, managed scratch space, margin comments, and automatic prose-only reads (`read: prose`) that strip inline drafting comments and internal links on `reader-sim` and `character-sim`.

```bash
meridian mars add haowjy/creative-writing-skills
meridian mars sync
```

Then run `meridian` in the project directory: the session runs as `muse` (or `meridian -a spark` / `meridian -a press`), and a new project runs setup on first launch (`meridian bootstrap` runs it again). Note that `writer` defaults to Opus at high effort for prose quality—override it in your project's `mars.toml` (the Mars package config) if you prefer a lighter default model.

## Development

`plugin/`, the marketplace catalogs and the root `package.json` are generated by Mars (Meridian's package and plugin build manager) from `agents/`, `skills/`, `bootstrap/` and the dependency graph, and CI fails when they are stale. The commands, release steps and rules for changing this package are in [AGENTS.md](AGENTS.md).

## License

Apache License 2.0. See [LICENSE](LICENSE).
