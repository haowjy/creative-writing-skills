# Creative Writing Skills

[![CI](https://github.com/haowjy/creative-writing-skills/actions/workflows/ci.yml/badge.svg)](https://github.com/haowjy/creative-writing-skills/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)

Writing skills and specialist agents for long-form **fiction** and **nonfiction** (essays, docs, READMEs, tutorials, reviews, and research pieces). Drafting, critique, and blind-reading passes can run in separate fresh sessions with only the notes each pass should see, while voice rules, story canon, and vetted sources live in plain Markdown files (`kb/`) in your project folder. Works in Claude Code, Codex, Grok Build, OpenCode, Antigravity, Pi, Claude.ai, and Meridian CLI.

[Why single-chat breaks](#why-single-chat-ai-writing-breaks) · [Three lead agents](#three-lead-agents) · [Core workflows](#core-workflows) · [Commands](#commands-you-invoke) · [Quick install](#quick-install) · [Examples](#examples) · [Under the hood](docs/how-it-works.md) · [Research](docs/research.md) · [Meridian Flow (waitlist)](https://www.meridian-flow.com/?ref=cws)

---

## Why single-chat AI writing breaks

Prompting a model to "sound human" or "stay consistent" breaks down across a long project. Creative Writing Skills replaces one-chat writing with isolated passes, plain-Markdown memory (`kb/`), separate drafts, and research-backed craft rules:

| Failure mode | What studies measured ([`docs/research.md`](docs/research.md)) | What Creative Writing Skills does instead |
|---|---|---|
| **Structural AI tells survive surface editing** | Narrative-structure features alone separate AI from human stories at **93.2% F1**; after automated style rewrites modeled on professional edits, detection dropped only from **95.5% to 93.9%** ([StoryScope](https://arxiv.org/abs/2604.03136); [LAMP](https://arxiv.org/html/2409.14509)). | Separates planning, drafting, and structure-first review (`critic`, `creative-writing-craft`, `writing-principles`) and stores narrator rules in `kb/styles/`. |
| **Models miss their own errors and drift over long chats** | **94%** of failed self-refinements come from bad feedback ([Self-Refine](https://arxiv.org/abs/2303.17651)); showing the same text as external input raises error catching **+23 to +93 percentage points** ([Chen et al.](https://arxiv.org/abs/2606.05976)); multi-turn chats drop accuracy **−39%** on analytical tasks ([Laban et al.](https://arxiv.org/abs/2505.06120)). | Splits drafting (`writer`), editorial review (`critic`), and blind reading (`reader-sim`, `cold-reader`) into fresh sessions, holding revisions in a separate draft until you accept them. |
| **Models leak secrets characters shouldn't know** | A guesser matched withheld secret words to the right story up to **79%** of the time vs. 50% chance ([Holtzman & West](https://arxiv.org/pdf/2605.10794)); open models used hidden speech **67–72 points above baseline** until hidden events were replaced with what the character observed ([Curse of Knowledge](https://arxiv.org/abs/2610.17327)). | Strips inline notes and internal links with [`clean_read.py`](skills/iceberg-method/resources/clean_read.py) before blind reads and scopes POV briefs to what that character knows (`character-sim`, `who-knows-what.md`). |
| **LLM editing flattens nonfiction voice and stance** | LLM edits cut pronouns **40–60%** (**31–56%** even under minimal-edit prompts), and heavy LLM essay use raised neutral stances **+68.9%** ([Abdulhai et al.](https://arxiv.org/abs/2603.18161)); post-training packs participial clauses **up to 5.3×** and nominalizations **up to 2.1×** across model sizes ([Reinhart et al., *PNAS* 2025](https://arxiv.org/abs/2410.16107)). | `press` sets the reader job and five craft levers before drafting, vets claims against primary sources, checks voice and claims after edits, and runs `cold-reader`, `reader-sim`, and `/ai-checker`. |

---

## Three lead agents

Start a session with one of the three lead agents. Each sets up the right workflow and loads its craft and memory skills automatically; `muse` delegates fiction passes to [`writer`, `critic`, `reader-sim`, `character-sim`, `brainstormer`, `web-researcher`, and `sweeper`](docs/skills.md#agents), while `press` drafts inline and delegates fresh-eyes and research passes to `cold-reader`, `reader-sim`, `web-researcher`, `explorer`, `session-miner`, and `sweeper`:

| Agent | Best for | How it works | Guide |
|---|---|---|---|
| [**`muse`**](agents/muse.md) | Novels, serials, and multi-chapter fiction | Multi-agent fiction studio: delegates drafting to `writer`, runs blind `reader-sim`, `critic`, and `character-sim` passes, and updates `kb/` canon as chapters finish. | [Using `muse`](docs/muse.md) |
| [**`spark`**](agents/spark.md) | Fast single-chat fiction or lower-cost sessions | Lightweight inline partner: plans, grounds, drafts, revises, and checks prose in one chat with no subagents. Doesn't get true blind-read or POV isolation automatically; open a separate session for blind passes. | [Using `spark`](docs/spark.md) |
| [**`press`**](agents/press.md) | Articles, essays, docs, READMEs, tutorials, postmortems, reviews, and research pieces | Matches the reader's job and form, vets primary sources with saved notes, revises structure before prose, and runs fresh-eyes `cold-reader` / `reader-sim` checks. | [Using `press`](docs/press.md) |

*Don't have agents installed (Claude.ai web chat, Codex native plugin, or `npx skills`), or already in a chat? Run [**`/muse`**](skills/muse/SKILL.md), [**`/spark`**](skills/spark/SKILL.md), or [**`/press`**](skills/press/SKILL.md) as a skill instead (`/muse` runs without isolated subagents on skills-only hosts; `/spark` is usually the better fit there).*

---

## Core workflows

Two signature skills sit at the heart of the workflow — both work across fiction and nonfiction:

| Workflow | What it does | Try saying | Guide |
|---|---|---|---|
| [**`/writing-loop`**](skills/writing-loop/SKILL.md) | Runs autonomous draft → blind read → critique → repair cycles in a separate draft, stopping when only taste, voice, or direction calls remain | *"Run `/writing-loop` on chapter 5"* | [Writing loop guide](docs/writing-loop.md) |
| [**`/iceberg-method`**](skills/iceberg-method/SKILL.md) | Stores beat intent, deliberate omissions, and canon links in inline HTML comments and `.context/` notes, strips clean reads (`clean_read.py`), and manages margin comments | *"Run `/iceberg-method` to add beat notes and prep a clean read of chapter 3"* | [Iceberg theory guide](docs/iceberg-method.md) |

---

## Commands you invoke

The three lead agents work on their own. Call any of these writer commands directly whenever you want a specific pass *(with the Claude Code native plugin, pick them from the `/` menu where they carry the `/creative-writing-skills:` prefix)*:

| Command | What it does | Try saying |
|---|---|---|
| [**`/project-setup`**](skills/project-setup/SKILL.md) | One-time guided setup: interviews you, adapts to your existing folder without overwriting files, and creates `AGENTS.md`, `kb/`, and starter style files | *"Run `/project-setup` for this folder"* |
| [**`/style-creator`**](skills/style-creator/SKILL.md) | Extracts narrator voice guides, character voice sheets, and an editorial style sheet from your prose samples | *"Run `/style-creator` on chapters 1–2 and my edits"* |
| [**`/llm-writing`**](plugin/claude/skills/llm-writing/SKILL.md) | Tightens docs, notes, READMEs, PR bodies, or prompts for a named reader and strips default LLM phrasing | *"Run `/llm-writing` on this design doc"* |
| [**`/reader-sim`**](skills/reader-sim/SKILL.md) | Strips notes into a clean copy and spawns a blind first-time reader reaction, moment by moment, without craft advice | *"Spawn `/reader-sim` on chapter 4 as a serial reader"* |
| [**`/character-sim`**](skills/character-sim/SKILL.md) | Spawns a POV-scoped in-character simulation, or checks a draft for out-of-character moves and leaked secrets | *"Spawn `/character-sim` to simulate how [character] would react in [situation]"* |
| [**`/critic`**](skills/critic/SKILL.md) | Spawns an editorial and craft review across structure, character, voice, prose, continuity, and facts | *"Spawn `/critic` on chapter 4"* |
| [**`/cold-reader`**](plugin/claude/skills/cold-reader/SKILL.md) | Spawns a stranger who wasn't in the chat to check docs, READMEs, KB pages, PR bodies, or prompts | *"Spawn `/cold-reader` on README.md as a first-time developer"* |
| [**`/sweeper`**](plugin/claude/skills/sweeper/SKILL.md) | Spawns `sweeper` to record finished chapters, canon, or research into `kb/`, or sweep stale notes | *"Spawn `/sweeper` to update `kb/` from chapter 4"* |
| [**`/rethink`**](skills/rethink/SKILL.md) | Suspects the underlying premise when fixes keep missing: writes it down, tests it with fresh eyes, and offers 2–3 genuinely different directions | *"Run `/rethink` on chapter 5 — it still feels flat"* |
| [**`/creative-research`**](skills/creative-research/SKILL.md) | Researches real-world history, trades, mechanics, and comparable works, saving grounded notes separate from canon | *"Run `/creative-research` on how medieval river tolls worked"* |
| [**`/ai-checker`**](plugin/claude/skills/ai-checker/SKILL.md) | Runs a local AI-cadence checker (needs a shell) and flags paragraphs and phrases to reread | *"Run `/ai-checker` on draft.md"* |
| [**`/atlas`**](plugin/claude/skills/atlas/SKILL.md) | Generates a browsable HTML map or walkthrough of your cast, factions, timelines, concepts, or research sources | *"Build an atlas of chapters 1–6 (or of this research topic)"* |
| [**`/brainstorm`**](plugin/claude/skills/brainstorm/SKILL.md) | Opens an unclear premise, angle, or stuck problem and diverges into grounded options before committing | *"Run `/brainstorm` on three angles for this opening"* |
| [**`/grill`**](plugin/claude/skills/grill/SKILL.md) | Stress-tests a premise, outline, or argument one decision at a time with concrete recommendations | *"Run `/grill` on my essay outline before I draft"* |
| [**`/first-principles`**](plugin/claude/skills/first-principles/SKILL.md) | Questions inherited framing, separates verified facts from assumptions, and resets a stalled piece | *"Run `/first-principles` on why this draft feels stuck"* |
| [**`/swarm`**](plugin/claude/skills/swarm/SKILL.md) | Fans out parallel passes across angles, models, or files and returns one synthesized report | *"Run `/swarm` to test three different openings in parallel"* |

See **[docs/skills.md](docs/skills.md)** for experimental skills ([`/arc-loop`](skills/arc-loop/SKILL.md), [`/scene-blocking`](skills/scene-blocking/SKILL.md), [`/screen-and-sound-craft`](skills/screen-and-sound-craft/SKILL.md), [`/media-production`](skills/media-production/SKILL.md)) and the full agent and skill reference.

---

## Quick install

Pick the path that matches your tool:

- **Claude Code:** use the native plugin below (or Mars CLI if you want project-pinned files).
- **Codex:** use **Mars CLI** below (or Meridian CLI) to get both skills and native `.codex/agents/`. Codex's native plugin loads skills only.
- **Grok Build, OpenCode, Antigravity:** use either Mars CLI or the native plugin commands below.
- **Pi:** use Mars CLI or Meridian CLI with `--link pi`; plain Pi runs the skills only, and Meridian CLI adds the agents ([details](docs/install.md#pi)).
- **Meridian Flow:** add the [Meridian Flow plugin](https://github.com/haowjy/meridian-flow-plugin) to write in your Flow Spaces from Claude Code, Codex, OpenCode, Antigravity, or Pi ([details](docs/install.md#meridian-flow)).
- **Claude.ai (no terminal):** **Customize** → **Plugins** → **Add** → **Add marketplace** → **Add from a repository** → `haowjy/creative-writing-skills` → **Sync**, then install (or upload `creative-writing-skills-plugin.zip` from [Releases](https://github.com/haowjy/creative-writing-skills/releases/latest)).
- **Meridian CLI:** `uv tool install meridian-cli`, then `meridian init --add haowjy/creative-writing-skills --link claude,codex,agy,opencode,pi && meridian` (keep only the tools you have installed; see [docs/install.md](docs/install.md#meridian-cli) for multi-model passes and `meridian bootstrap`).

### Claude Code (native plugin)

```text
/plugin marketplace add haowjy/creative-writing-skills
/plugin install creative-writing-skills@creative-writing-skills
```

### Mars CLI (zero-install for Claude Code, Codex, Grok Build, OpenCode, Antigravity, Pi)

[Mars](https://github.com/haowjy/mars-agents) installs the full skill set and native agents straight into your project folder (plain Pi runs the skills only; swap `--link claude` for `claude,codex`, `grok`, `opencode`, `agy`, or `pi`):

```bash
# Node (npx)
npx -y @meridian-flow/mars-agents@latest add haowjy/creative-writing-skills --link claude

# Python (uv)
uvx --from mars-agents@latest mars add haowjy/creative-writing-skills --link claude
```

*(Using another Agent Skills-compatible tool? Install the compiled skills — skills only, no specialist agents; best with `/spark` or `/press` — via `npx skills add https://github.com/haowjy/creative-writing-skills/tree/main/plugin/claude`.)*

<details>
<summary>Native plugin commands for Grok Build, OpenCode, Antigravity, and Codex (skills only)</summary>

```bash
# Grok Build (formerly Cursor)
grok plugin marketplace add haowjy/creative-writing-skills
grok plugin install creative-writing-skills --trust

# OpenCode
opencode plugin add git+https://github.com/haowjy/creative-writing-skills.git

# Antigravity
agy plugin install https://github.com/haowjy/creative-writing-skills/tree/main/plugin/agy

# Codex (skills only; use Mars CLI above or Meridian CLI for agents)
codex plugin marketplace add haowjy/creative-writing-skills
codex plugin add creative-writing-skills@creative-writing-skills
```

</details>

**First run:**
1. Run **`/project-setup`** once in your project folder — it adapts to existing files without overwriting them (Claude Code native plugin: `/creative-writing-skills:project-setup`; Claude Code via Mars: `/project-setup`; Claude.ai web: enable `project-setup` in **Customize** → **Skills**, type `/project-setup`, and paste the output into your Claude Project — see [Claude.ai setup](docs/install.md#claudeai)).
2. Launch **`muse`**, **`spark`**, or **`press`**: `claude --agent creative-writing-skills:muse` (native plugin), `claude --agent muse` (Mars), `meridian`, `agy --agent muse`, or pick the agent in Codex / Grok Build / OpenCode (or invoke `/muse`, `/spark`, `/press` on skills-only hosts).

<details>
<summary>Lower-cost or free models (copy-paste into <code>mars.toml</code>)</summary>

By default, `muse` (`opus`), `writer` (`neon`), and `critic` (`astra`) target frontier models. On smaller plans, either start with **`spark`** (single-chat, defaults to `sonnet`, no subagent spawns) or paste one of the presets below into your project's `mars.toml` and run `mars sync` (or `meridian mars sync`). `"..."` keeps the package's remaining backups behind your picks, and Mars skips any model your linked tools don't offer (`hy4-flash` and `deepseek` apply when OpenCode or Pi is linked).

**Lower-cost mix (`sonnet`, `helium`, `sol`, `hy4-flash`):**

```toml
[agents.muse]
models = ["sonnet", "helium", "sol", "hy4-flash", "..."]

[agents.writer]
models = ["helium", "sonnet", "hy4-flash", "sol", "..."]

[agents.critic]
models = ["sol", "sonnet", "helium", "deepseek", "..."]

[agents.reader-sim]
models = ["sol", "sonnet", "helium", "hy4-flash", "..."]

[agents.character-sim]
models = ["sonnet", "helium", "deepseek", "terra", "..."]
```

**Free models (OpenCode / Pi):** free model IDs rotate, so run `mars models list --all` (or `meridian mars models list --all`) to see what your harness currently lists with `-free`, then put those IDs first:

```toml
[agents.muse]
models = ["opencode/hy4-flash-free", "opencode/deepseek-v4.1-flash-free", "..."]

[agents.writer]
models = ["opencode/hy4-flash-free", "opencode/deepseek-v4.1-flash-free", "..."]

[agents.critic]
models = ["opencode/deepseek-v4.1-flash-free", "opencode/hy4-flash-free", "..."]

[agents.reader-sim]
models = ["opencode/hy4-flash-free", "opencode/deepseek-v4.1-flash-free", "..."]

[agents.character-sim]
models = ["opencode/deepseek-v4.1-flash-free", "opencode/hy4-flash-free", "..."]
```

</details>

See **[docs/install.md](docs/install.md)** for the full compatibility matrix, tool limitations, model overrides, and launch commands.

---

## Examples

Excerpts from [`examples/we-killed-the-dragon/`](examples/we-killed-the-dragon/), a fantasy serial written with these skills.

### 1. Working notes and links inside the chapter ([`iceberg-method`](docs/iceberg-method.md))

From [`examples/we-killed-the-dragon/chapters/01-the-crown.md`](examples/we-killed-the-dragon/chapters/01-the-crown.md):

```markdown
<!--
Making room for her is such a habit he does it even while he's sending her away. If she can get him laughing, they'll be on the same side again. Keep the lip and the cheek. They're small enough to pass between them in a crowd.

[Breakfast](.context/01-outline.md#breakfast) · [Kat](../kb/characters/kat.md)
-->

He told one of the riders to go with me. I started to squeeze onto the bench next to my father and he slid over to make room, lifting his arm so I could tuck myself under it. I got my nose an inch from his and stared.

First one to laugh loses. You can do anything you want with your face as long as you don't use your hands. My father could get to two if he bit the inside of his cheek. That's when I'd suck my top lip up against my nose. He never made it to three.
```

Inline HTML comments keep beat intent, deliberate omissions (what stays off the page and why), and canon links right beside the prose — invisible in rendered Markdown, and stripped cleanly into a copy by [`clean_read.py`](skills/iceberg-method/resources/clean_read.py) before a blind `reader-sim` or `character-sim` pass or publication.

### 2. Tracking who knows what (preventing secret leaks)

In the example serial, Kat, Brandt, and Hal each hold different pieces of the dragon secret. Trimmed from [`examples/we-killed-the-dragon/kb/world/who-knows-what.md`](examples/we-killed-the-dragon/kb/world/who-knows-what.md):

| Secret | Kat | Brandt | Hal | Ordinary people |
|---|---|---|---|---|
| Killing the dragon stopped the snow | Yes | Yes | Yes | Yes, and they're glad |
| It's also why the sea's rising | **No.** She's never thought about it | Yes | No | Some have half wondered |
| The northern king's dead | Yes, since the barn | Yes, he did it | **No.** He thinks his father's ill | No. They've heard he's ill |
| Kat's got Hal's ring | Yes | **No.** She hasn't told him | Yes | No |

### 3. Narrator voice rules, refined from drafts and test readers

Trimmed from [`examples/we-killed-the-dragon/kb/styles/voice.md`](examples/we-killed-the-dragon/kb/styles/voice.md):

> - **Start with the thing that happens.** Kat doesn't open a paragraph with "So", "Then" or "That's why". `"Something hit the gate"`, and not `"Then something hit the gate"`.
> - **Watch for:** ending every paragraph on a neat little line, and bringing every object back later. Test readers liked both, and they were also what made people wonder if a machine wrote it.
> - **Worth keeping from the drafts:** when something hurts, she changes the subject or gets very exact about a number, and nobody explains it.

Browse [`examples/we-killed-the-dragon/`](examples/we-killed-the-dragon/) (open `examples/we-killed-the-dragon/kb/atlas/story-atlas.html` locally in a browser for an interactive story map), or see a longer ongoing serial at **[`haowjy/pokemon-amber`](https://github.com/haowjy/pokemon-amber)** *(spoiler warning: plans and notes reveal future turns)*. For a nonfiction example written with `press`, read **[Engineering Creative Writing](https://www.meridian-flow.com/blog/engineering-creative-writing?ref=cws)** (and see **[Using `press`](docs/press.md)**).

---

## Prefer a web app?

**[Meridian Flow](https://www.meridian-flow.com/?ref=cws)** is a dedicated writing workspace built on this same open-source package: full specialist agents, live co-editing, margin comments, chapter history, and automatic clean reads on the web, with no terminal or local files. Currently waitlist-only: [join the waitlist at meridian-flow.com](https://www.meridian-flow.com/?ref=cws).

---

## Documentation

- **Agent guides:** [Using `muse` (multi-agent fiction)](docs/muse.md) · [Using `spark` (single-chat fiction)](docs/spark.md) · [Using `press` (nonfiction)](docs/press.md)
- **Workflow guides:** [Iceberg theory (inline notes & clean reads)](docs/iceberg-method.md) · [Writing loop (autonomous review & repair)](docs/writing-loop.md) · [What happens under the hood](docs/how-it-works.md)
- **Setup & reference:** [Per-host install & compatibility](docs/install.md) · [All agents & skills](docs/skills.md)
- **Research & development:** [Research & craft sources](docs/research.md) · [Architecture](docs/architecture.md) · [Migration](docs/migration.md) · [Changelog](CHANGELOG.md) · [Development (AGENTS.md)](AGENTS.md) · [License (Apache 2.0)](LICENSE)
