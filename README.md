# Creative Writing Skills

[![CI](https://github.com/haowjy/creative-writing-skills/actions/workflows/ci.yml/badge.svg)](https://github.com/haowjy/creative-writing-skills/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)

Write long-form fiction and nonfiction with AI that keeps your voice, tracks continuity and sources in Markdown files, and tests drafts with fresh eyes. Works in Claude.ai, Claude Code, Codex, Grok Build (formerly Cursor), OpenCode, Antigravity, and Meridian CLI.

[Why these skills](#why-these-skills) · [How to use them](#how-to-use-them) · [Examples](#examples) · [Getting started](#getting-started) · [Under the hood](docs/how-it-works.md) · [All agents & skills](docs/skills.md) · [Install guide](docs/install.md) · [Meridian Flow (waitlist)](https://www.meridian-flow.com)

---

## Why these skills

Writing a long story or researched essay in a single chat breaks down in predictable ways: the model already knows your twist when you ask if it lands, leaks secrets characters shouldn't know yet, flattens your voice into neat little paragraph endings, and loses canon across chapters.

Creative Writing Skills fixes that by giving each job its own clean context and storing settled story facts, voice rules, and vetted sources in plain Markdown files.

---

## How to use them

This package ships **both specialist agents and craft skills**:

1. **Start with a skill** — **`/muse`** for a full multi-agent fiction studio (delegates drafting and checks to specialist agents), **`/spark`** for lightweight single-chat fiction (no subagent spawning), or **`/press`** for nonfiction. *(Where your host supports dedicated agents — Meridian CLI, Meridian Flow, Claude Code, Antigravity, Grok Build, OpenCode — you can also start the matching `muse`, `spark`, or `press` agent directly.)*
2. **Work normally** — brainstorm, outline, draft, and revise in conversation. `/muse`, `/spark`, and `/press` pull in the right craft skills automatically, keep revisions in a separate draft until you say yes, and update your `kb/` notes as chapters finish.
3. **Call writer tools as needed** — `/project-setup` (one-time onboarding), `/style-creator` (voice guides from your samples), `/reader-sim` (blind first-time reader), `/critic` (editorial/craft review), `/character-sim` (POV character conversation/check), or `/writing-loop` (autonomous review-and-repair loop).

*(On skill-only hosts, open a fresh chat with `/reader-sim` or `/character-sim` and paste only the clean chapter or POV notes so the reviewer sees only what you paste.)*

**Under the hood:** each agent is a wall around what it may read — see **[What the agents and skills do under the hood](docs/how-it-works.md)** for isolation mechanics, review loops, and the agent diagram.

---

## Examples

Excerpts from [`examples/we-killed-the-dragon/`](examples/we-killed-the-dragon/), a fantasy serial written with these skills.

### 1. Working notes and links inside the chapter (`iceberg-theory`)

From [`examples/we-killed-the-dragon/chapters/01-the-crown.md`](examples/we-killed-the-dragon/chapters/01-the-crown.md):

```markdown
<!--
Making room for her is such a habit he does it even while he's sending her away. If she can get him laughing, they'll be on the same side again. Keep the lip and the cheek. They're small enough to pass between them in a crowd.

[Breakfast](.context/01-outline.md#breakfast) · [Kat](../kb/characters/kat.md)
-->

He told one of the riders to go with me. I started to squeeze onto the bench next to my father and he slid over to make room, lifting his arm so I could tuck myself under it. I got my nose an inch from his and stared.

First one to laugh loses. You can do anything you want with your face as long as you don't use your hands. My father could get to two if he bit the inside of his cheek. That's when I'd suck my top lip up against my nose. He never made it to three.
```

Inline comments keep beat notes and links right next to the prose. Before a blind `reader-sim` or `character-sim` pass on agent-capable hosts, `muse` strips them into a clean copy automatically using a bundled script ([`clean_read.py`](skills/iceberg-theory/resources/clean_read.py)); on Claude.ai web chat, remove them by hand.

### 2. Tracking who knows what (so characters don't leak secrets early)

From [`examples/we-killed-the-dragon/kb/world/who-knows-what.md`](examples/we-killed-the-dragon/kb/world/who-knows-what.md) (updated by `muse` as chapters finish):

| Secret | Kat | Brandt | Hal | Ordinary people |
|---|---|---|---|---|
| Killing the dragon stopped the snow | Yes | Yes | Yes | Yes, and they're glad |
| It's also why the sea's rising | **No.** She's never thought about it | Yes | No | Some have half wondered |
| The northern king's dead | Yes, since the barn | Yes, he did it | **No.** He thinks his father's ill | No. They've heard he's ill |
| Kat's got Hal's ring | Yes | **No.** She hasn't told him | Yes | No |

### 3. Narrator voice rules, refined from real drafts and test-reader feedback

From [`examples/we-killed-the-dragon/kb/styles/voice.md`](examples/we-killed-the-dragon/kb/styles/voice.md):

> - **Start with the thing that happens.** Kat doesn't open a paragraph with "So", "Then" or "That's why". `"Something hit the gate"`, and not `"Then something hit the gate"`.
> - **Watch for:** ending every paragraph on a neat little line, and bringing every object back later. Test readers liked both, and they were also what made people wonder if a machine wrote it.
> - **Worth keeping from the drafts:** when something hurts, she changes the subject or gets very exact about a number, and nobody explains it.

**More examples:** browse [`examples/we-killed-the-dragon/`](examples/we-killed-the-dragon/) (open `examples/we-killed-the-dragon/kb/atlas/story-atlas.html` locally in a browser to see an interactive story map), or see a longer ongoing serial at **[`haowjy/pokemon-amber`](https://github.com/haowjy/pokemon-amber)** *(spoiler warning: plans and notes reveal future plot turns)*.

---

## Getting started

### 1. Pick your setup

| If you use... | What you get | Go to |
|---|---|---|
| **Claude.ai** *(no terminal, no coding)* | Craft skills, voice guides, and continuity checklists *(unified Claude Desktop runs specialist agents and writes to granted folders; web chat is skills-only — use `/spark` or `/press`, and open a fresh chat with `/reader-sim` or `/character-sim` for blind passes)* | [Claude.ai](#claudeai) |
| **Claude Code, Grok Build (formerly Cursor), OpenCode, Antigravity** | Native plugin inside the app you already use: specialist agents + project files on disk | [Native plugins](#native-plugins) |
| **Codex** | Native plugin loads skills + files on disk *(Codex plugins don't load agents — use Meridian CLI below to run specialist agents in Codex)* | [Native plugins](#native-plugins) |
| **Meridian CLI** *(wraps your agentic coding tools)* | Everything above (including specialist agents in Codex), plus: **replaces the coding system prompt for that session** (leaving your coding setup untouched), **enforces blind-read context isolation** at the harness level (`standing-context: false` keeps project instructions and goals out of blind reads), and lets you **mix models across roles** (e.g., draft with Claude Code, critique with Codex, route helpers to cheaper models) | [Meridian CLI](#meridian-cli) |

#### Claude.ai

In the sidebar: **Customize** → **Plugins** (or **Plugins**) → **Add** → **Add marketplace** → **Add from a repository**, enter `haowjy/creative-writing-skills`, click **Sync**, then install the **creative-writing-skills** plugin. It needs no folder path, and you get the full plugin. *(Or **Add** → **Upload plugin** with a zip from [Releases](https://github.com/haowjy/creative-writing-skills/releases/latest): pick `creative-writing-skills-plugin.zip`, not GitHub's "Source code" zip or **Download ZIP**, which hold the whole repository and aren't packaged as a plugin to upload.)*

#### Native plugins

- **Claude Code:**
  ```text
  /plugin marketplace add haowjy/creative-writing-skills
  /plugin install creative-writing-skills@creative-writing-skills
  ```

<details>
<summary>Install commands for Codex, Grok Build (formerly Cursor), OpenCode, and Antigravity</summary>

```bash
# Codex (skills only via native plugin; use Meridian CLI for agents)
codex plugin marketplace add haowjy/creative-writing-skills
codex plugin add creative-writing-skills@creative-writing-skills

# Grok Build (formerly Cursor)
grok plugin marketplace add haowjy/creative-writing-skills
grok plugin install creative-writing-skills --trust

# OpenCode
opencode plugin add git+https://github.com/haowjy/creative-writing-skills.git

# Antigravity
agy plugin install https://github.com/haowjy/creative-writing-skills/tree/main/plugin/agy
```

</details>

#### Meridian CLI

First install [Meridian CLI](https://github.com/haowjy/meridian-cli) 0.45 or later and make sure at least one agentic coding tool (Claude Code, Codex, OpenCode, Antigravity, or Pi) is installed. Then initialize your project folder, link your tool (`claude`, `codex`, `opencode`, `agy`, or `pi`), and launch:

```bash
meridian init --add haowjy/creative-writing-skills --link claude
# Optional: link several tools so specialist passes can run across models
# meridian init --add haowjy/creative-writing-skills --link claude,codex
meridian
```

*(Or run `meridian bootstrap --add haowjy/creative-writing-skills --link claude` to initialize, install, and launch guided project setup in one step.)*

`meridian` starts `muse`, unless you set another default agent. Use `meridian -a spark` for solo fiction or `meridian -a press` for nonfiction. See **[docs/install.md](docs/install.md)** for the full compatibility matrix and host limitations.

### 2. Run project setup once

If you aren't using `meridian bootstrap` (which runs setup automatically), run **`project-setup`** once in your story folder before writing (`muse` will also suggest it if the folder isn't set up yet):

- **Claude.ai:** enable `project-setup` in **Customize** → **Skills** and type `project-setup`. In web chat it returns `AGENTS.md`, a `kb/` outline, and style guidance to paste into your Claude Project's instructions/files (in unified Claude Desktop with a granted folder, it writes files directly).
- **Claude Code:** `/creative-writing-skills:project-setup`
- **Meridian CLI (if initialized with `meridian init`), Codex, Grok Build, OpenCode, Antigravity:** ask your session to run the `project-setup` skill.

It interviews you, collects writing samples, adapts to whatever folder layout you already have, and sets up your project conventions, knowledge base, and first style files.

### 3. Start `muse` and send your first prompt

Start with **`muse`** for fiction (`spark` to draft inline in the same chat, `press` for nonfiction).

**How to start:**
- **Meridian CLI:** `meridian` (or `meridian -a muse` if your default is another agent), `meridian -a spark`, or `meridian -a press`
- **Claude Code:** `claude --agent creative-writing-skills:muse` (replace `muse` with `spark` or `press`)
- **Antigravity:** `agy --agent muse` (or `spark` / `press`)
- **Grok Build, OpenCode:** start a session and select the `muse` (or `spark` / `press`) agent
- **Claude.ai web chat, Codex (native plugin):** enable **`/spark`** (lightweight single-chat fiction), **`/muse`** (fiction), or **`/press`** (nonfiction)

Try one of these as your first message:

- **Start a new story:** *"I want to start a fantasy serial about a kid who steals a crown from a dead king. Help me sort out what's undecided, brainstorm 3 angles for the opening, and don't draft prose yet."*
- **Continue an existing draft:** *"Here are chapters 1–3 and a few prose samples. Run `/style-creator` to capture my voice, and flag any continuity gaps before we outline chapter 4."*
- **Write nonfiction:** *(with `press`)* *"I want to write a 1,500-word essay on why most AI writing tools flatten voice. Help me settle who it's for and the angle before we outline."*

---

## Skills worth asking for by name

`muse` (and `spark` / `press`) loads most craft skills automatically. These are the ones you'll most often ask for directly:

| Skill | What it does | Try saying |
|---|---|---|
| **`style-creator`** | Builds narrator voice guides, character voice sheets, and a separate editorial style sheet from your prose samples | *"Run `/style-creator` on chapters 1–2 and my edits"* |
| **`reader-sim`** | Prepares a clean copy and spawns a blind first-time reader reaction, moment by moment, without craft advice | *"Run `/reader-sim` on chapter 4 as a serial reader"* |
| **`character-sim`** | Prepares POV-safe context and spawns an in-character chat, or checks a draft for out-of-character moments and leaked secrets | *"Run `/character-sim` — let me talk to [character] right after [scene]"* |
| **`critic`** | Runs an editorial and craft review across structure, character, voice, prose, continuity, and facts | *"Run `/critic` on chapter 4"* |
| **`writing-loop`** | Runs draft → blind read → critique → repair in a separate draft, stopping when the remaining decisions are about taste, voice, or direction | *"Run `/writing-loop` on chapter 5"* |
| **`atlas`** | Generates a clickable HTML map of your cast, factions, timelines, or arcs | *"Build a story atlas of chapters 1–6"* |

See **[docs/skills.md](docs/skills.md)** for all agents, craft and general skills, experimental skills, and the suggested project layout.

---

## Prefer a web app?

**[Meridian Flow](https://www.meridian-flow.com)** is a dedicated writing workspace built on this same open-source package — full specialist agents, live co-editing, margin comments, chapter history, and automatic clean reads on the web, with no terminal or local files. Currently waitlist-only: [join the waitlist at meridian-flow.com](https://www.meridian-flow.com).

---

## Documentation

- **Guides & reference:** [What the agents and skills do under the hood](docs/how-it-works.md) · [Per-host install & compatibility](docs/install.md) · [All agents & skills](docs/skills.md)
- **Architecture, upgrading & development:** [Architecture](docs/architecture.md) · [Research](docs/research.md) · [Migration](docs/migration.md) · [Changelog](CHANGELOG.md) · [Development (AGENTS.md)](AGENTS.md) · [License (Apache 2.0)](LICENSE)
