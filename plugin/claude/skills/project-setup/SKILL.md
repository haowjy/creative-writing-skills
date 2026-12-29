---
name: project-setup
description: |
  One-time project onboarding and setup: adapts to any existing workspace, gathers project goals and writing samples, settles spoiler-free conventions, KB layout, and initial style files, then hands into the first writing step. User-invoked; run once when starting a project.
metadata:
  type: checkpoint
disable-model-invocation: true
---

# Project Setup & Onboarding

Onboard the author smoothly from an empty workspace (or an already-scaffolded
project) to their first real writing step. Keep setup light and conversational.

## First: Inspect Silently & Load One Environment Walkthrough

Inspect the workspace before asking anything: check for a starter or existing
`AGENTS.md` / `CLAUDE.md`, prose or draft folders (`manuscript/`, `chapters/`,
`story/`, `Draft.md`, `episodes/`), notes/KB folders (`kb/`, `research/`,
`notes/`), and any existing chapters or samples. Adapt to what is already there
and skip any question the workspace already answers.

Infer the environment from the session (or ask once if unclear), then read
**exactly one** walkthrough and follow its environment notes:

- `resources/meridian-flow.md`: Meridian Flow Space (web or local CLI wrappers).
- `resources/meridian-cli.md`: meridian-cli, with the package installed by `mars add`.
- `resources/claude-code.md`: Claude Code with this plugin.
- `resources/claude-desktop.md`: claude.ai, Claude Desktop, or Cowork.
- `resources/other-harnesses.md`: Codex, Cursor, OpenCode, Grok, or Antigravity.

Do not load the others.

## 1. Lightweight Onboarding Intake

Ask only what is not already recorded in the workspace (in Meridian Flow, the
UI onboarding has captured all but who it's for; ask that). Keep it to
one brief conversational pass covering these onboarding signals:

- **What you're working on:** a novel, web serial, or short stories (`book`);
  non-fiction (`article`); a world or setting (`world`); or a script (`script`).
- **Who it's for (and where you're coming from):** intended audience(s) or
  demographic(s) (one segment, several, or broad) — plus whatever of the
  author's own demographic or lived background they want to share so everyday
  grounding, social instincts, and references match their real experience
  instead of generic defaults.
- **Stage:** starting fresh, or already underway (if underway, ask what
  chapters, notes, or writing samples they want to bring in).
- **Experience:** new to writing, writing for yourself, publishing online/books,
  or professional.
- **Working style:** plan it out first, find it as you go, or some of both.
- **Where you want help:** ideas and plotting, drafting, revising, keeping the
  world straight, or honest feedback.

## 2. Branch by Kind of Work & Starting State

Match the layout to what they are making, or adopt the project's existing
folders when already underway:

- **Book (novel, web serial, short stories):** prose in `manuscript/` (or the
  author's existing `chapters/`/`story/`), durable story notes in `kb/` (load
  `/creative-writing-skills:story-memory` for a starting KB layout that fits the scale), and
  `/creative-writing-skills:worldbuilding` when the story's setting needs explicit contracts or a
  `common-knowledge.md` boundary table. For longer works (novels, web serials,
  series), suggest grouping chapters one level deep by whatever story unit fits
  the work — arcs, acts, parts, volumes, or contained stretches — so chapters
  and their `.context/` notes stay bounded instead of piling into one flat
  folder (keep short stories or novellas flat).
  - *Bringing writing samples or existing chapters:* read them, save samples
    under `kb/samples/` (or the project's samples folder), analyze voice into
    `kb/styles/` (load `/creative-writing-skills:style-creator`), and share
    a quick voice read (*what stood out and what not to imitate*).
  - *Starting fresh (no samples yet):* capture rough voice feel (POV, tense,
    register, touchstones) and plan a short early voice-calibration scene so
    `kb/styles/` grows from real prose rather than abstract adjectives.
- **Non-fiction (`article`):** draft in `Draft.md` or `drafts/`,
  sourced research notes in `research/` (skip fiction folders like
  `characters/` and `timeline/`). Read any existing pieces for voice matching
  and pair with `/creative-writing-skills:press` (or the `press` agent).
- **World or setting:** `kb/characters/`, `kb/places/`, `kb/factions/`,
  `kb/timeline/`, `kb/rules/` (or adopt existing world folders), paired with
  `/creative-writing-skills:worldbuilding` to set explication and values contracts and any
  `common-knowledge.md` matrix.
- **Script:** `episodes/` and `kb/` (or existing `notes/`).

## 3. Quietly Settle `AGENTS.md` & Scratch Space

Propose concrete defaults and confirm only real boundary calls (especially: once
the author says yes to a draft, may agents move it into the prose folder, or will
the author?).

Merge into (or draft) the project's instruction file (`AGENTS.md`, or an
existing `CLAUDE.md`), keeping durable writer preferences distinct from
project-specific conventions. Don't add empty placeholder sections or copy
skill rules into it. Cover:

- **About the writer** (skip if already stored in a personal/user `AGENTS.md`,
  as in Meridian Flow): experience, working style, and where they want help.
  Put any shared demographic or lived background in `kb/styles/` (or Personal
  Space `AGENTS.md` in Flow) rather than project `AGENTS.md`, so `muse`,
  `spark`, and `writer` read it without leaking author context into blind
  `reader-sim` runs.
- **About this project (spoiler-free):** kind of work, stage, intended
  audience(s) or demographic(s), and at most a back-cover blurb. Keep
  `AGENTS.md` free of arc summaries, late-book plot twists, and hidden
  antagonist secrets, because most agents — including POV-scoped writers and
  critics (and blind `reader-sim` outside Meridian Flow) — receive it
  automatically. Store plot overviews and hidden secrets in dedicated KB or
  work files instead.
- **Layout, write boundary, style & vocab:** where prose and notes/KB live,
  who moves accepted drafts into the prose folder, active style files
  (`kb/styles/`) or voice goals, naming/POV conventions, and early canonical
  terms (`kb/vocab.md` at the KB root when named terms exist).

For fiction projects with a story-notes folder, also create its `AGENTS.md`
(`kb/AGENTS.md` in the default layout) using `/creative-writing-skills:story-memory`
`resources/kb-layout.md` § Starting Front Pages.

**Scratch / work space rule:**

- **If using Meridian Flow** (which auto-manages `.meridian/scratch/`) or
  `meridian-cli` (which auto-manages per-task work directories), **do not**
  create `work/` or `scratch/` folders in the project.
- **Otherwise** (Claude Code, Cowork, Cursor, Codex, OpenCode, Grok,
  Antigravity, or plain local repos), create a `work/` or `scratch/`
  folder for brainstorms, separate drafts, and critique reports, so they stay
  apart from the author's own pages.

**Local projects** (Claude Code, meridian-cli, and other local harnesses): offer
git and optional source tags for planning notes, following
`resources/local-projects.md`.

Once approved, create only what's missing, and never overwrite the author's
own decisions. On hosts without file tools (claude.ai chat), return the files
as text to save.

## 4. Warm Handoff into the First Writing Step

Do not stop at "setup complete." Briefly orient the author on what is ready and
how to continue in their environment:

- **Start with a skill (works everywhere):** `/creative-writing-skills:muse` for a full multi-agent
  fiction studio (delegates drafting and proactive checks where agents run),
  `/creative-writing-skills:spark` for lightweight single-chat fiction (no subagent spawning), or
  `/creative-writing-skills:press` for non-fiction — plus writer tools like `/creative-writing-skills:style-creator`,
  `/creative-writing-skills:reader-sim`, `/creative-writing-skills:critic`, and `/creative-writing-skills:character-sim`.
- **Or start a dedicated agent** (Meridian Flow, meridian-cli, Claude Code,
  Cowork, Cursor, OpenCode, Grok, Antigravity): `muse`, `spark`, or `press`.

Then ask what they want to tackle first (*"Anything else I should know? Your
idea, your style, where you're stuck"*) and move straight into their first real
writing step.
