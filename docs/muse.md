← [Creative Writing Skills](../README.md)

# Using `muse` (Multi-Agent Fiction Studio)

The [`muse`](../agents/muse.md) agent is for novels, web serials, and multi-chapter fiction on apps that support agents and subagents (Meridian CLI, Meridian Flow, Claude Code, Grok Build, OpenCode, Antigravity, and unified Claude Desktop). It delegates drafting, research, blind reading, critique, and canon updates to separate sessions so each pass starts with a clean context.

## Install & start

Haven't installed the package yet? See the **[Install guide](install.md)** (Claude Code native plugin, zero-install Mars CLI, or Meridian CLI).

Once installed, launch `muse`:

- **Meridian CLI:** `meridian` (or `meridian -a muse`)
- **Claude Code:** `claude --agent creative-writing-skills:muse` (native plugin) or `claude --agent muse` (installed via Mars CLI)
- **Antigravity:** `agy --agent muse`
- **Grok Build / OpenCode:** select the `muse` agent

*(Already in a chat, or don't have agents installed? Invoke `/muse` as a skill instead. On skills-only hosts without subagents — Claude.ai web chat or Codex's native plugin — `/muse` runs without isolated passes, so [`spark`](spark.md) / `/spark` is usually the better fit.)*

Run [`/project-setup`](../skills/project-setup/SKILL.md) once in a new or existing story folder — it interviews you, adapts to your existing files without overwriting chapters, and creates project instructions (`AGENTS.md` / `CLAUDE.md`), a `kb/` knowledge-base folder, and starter voice files.

## How a chapter moves through `muse`

You steer direction in the main chat and approve major stages (outline → draft → accept); `muse` runs specialist passes when a step calls for them:

1. **Direction and brainstorming.** Share a premise, chapter goal, or rough notes. When a turn or arc is open, `muse` runs 2–3 parallel `brainstormer` passes on distinct angles and brings back the options.
2. **Grounding research.** Before outlining unfamiliar details (trades, history, combat, customs), `muse` sends `web-researcher` to save notes in a research folder outside your story canon.
3. **Outlining.** `muse` writes terse beat outlines in `.context/` ([Iceberg theory guide](iceberg-theory.md)) and keeps unrevealed twists out of POV-limited briefs.
4. **Drafting.** `muse` briefs a fresh `writer` session with only the scene brief, voice guide, and POV-safe notes. Risky rewrites of settled chapters, competing takes, and loops land in a separate draft (`work/drafts/` on local projects, or a Flow draft), while research, notes, and direct edits go straight in.
5. **Independent checks before you read.**
   - **`reader-sim` (blind):** [`clean_read.py`](../skills/iceberg-theory/resources/clean_read.py) strips inline comments and internal links into a clean copy; `reader-sim` reads it cold and reports where it got hooked, confused, or bored.
   - **`critic`:** reads the full draft with inline comments intact to audit intent vs. execution, continuity, pacing, and prose.
   - **`character-sim`:** checks voice, agency, and POV knowledge boundaries so characters don't act on secrets they haven't learned.
6. **Accepting and updating canon.** You can hand-edit the chapter or ask for revisions. When you're happy with it, accept it (if it's in a separate draft, tell `muse` to move it into your manuscript on local projects, or click **Apply** in Meridian Flow). `sweeper` then updates `kb/` (characters, timeline, `who-knows-what.md`, canon) so the next session starts from current truth.

## First prompts to try

- **Start a new story:** *"I want to start a fantasy serial about a kid who steals a crown from a dead king. Help me sort out what's undecided, brainstorm 3 angles for the opening, and don't draft prose yet."*
- **Continue an existing draft:** *"Here are chapters 1–3 and a few prose samples. Run [`/style-creator`](../skills/style-creator/SKILL.md) to capture my voice, and flag any continuity gaps before we outline chapter 4."*
- **Unstick a flat chapter:** *"Chapter 5 feels tidy and predictable. Spawn a blind `/reader-sim` and a `/critic` pass, then propose two different ways to rebuild it."*

## Commands to call directly in `muse`

Most passes run automatically; call `/style-creator`, [`/writing-loop`](writing-loop.md), `/reader-sim`, `/character-sim`, `/critic`, [`/iceberg-theory`](iceberg-theory.md), `/rethink`, `/creative-research`, or `/atlas` whenever you want one on demand (see the [commands table](../README.md#commands-you-invoke) or [docs/skills.md](skills.md)). For multi-chapter rough drafting after you approve a first chapter for voice, try [`/arc-loop`](../skills/arc-loop/SKILL.md) *(experimental)*.
