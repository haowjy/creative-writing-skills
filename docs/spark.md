← [Creative Writing Skills](../README.md)

# Using `spark` (Single-Chat Fiction)

The [`spark`](../agents/spark.md) agent drafts and revises fiction in one chat with no subagents. It keeps your voice guides and settled facts in `kb/`, adds beat-level inline comments ([Iceberg theory guide](iceberg-method.md)), and uses a separate draft for risky rewrites or competing takes of settled prose.

**Tradeoff:** because everything happens in one session, `spark` already knows your outline, twists, and spoilers. It does **not** get the blind-read or POV isolation that [`muse`](muse.md)'s separate subagents get — when you want a truly blind reader, POV check, or unanchored critique, spin up a second session manually (see below).

## When to pick `spark` over `muse`

- You want faster, lower-cost back-and-forth drafting without spawning extra sessions on every turn.
- You're sketching a short story, a single scene, or early drafts where you want to steer line by line.
- You're on a skills-only host with no agents (**Claude.ai web chat**, **Codex native plugin**, or `npx skills` install) — run `/spark` as a skill.

## Install & start

Haven't installed the package yet? See the **[Install guide](install.md)** (native plugins, zero-install Mars CLI, Claude.ai, or `npx skills`).

Once installed, launch `spark`:

- **Meridian CLI:** `meridian -a spark`
- **Claude Code:** `claude --agent creative-writing-skills:spark` (native plugin) or `claude --agent spark` (installed via Mars CLI)
- **Antigravity:** `agy --agent spark`
- **Grok Build / OpenCode:** select the `spark` agent
- **Skills-only hosts (or inside an existing chat):** invoke `/spark`

Run [`/project-setup`](../skills/project-setup/SKILL.md) once before your first chapter (inside your project folder or Claude Project) — it adapts to existing files without overwriting chapters, and creates `AGENTS.md`, `kb/`, and starter voice files (on Claude.ai web it outputs them as Markdown to paste into your Claude Project).

## How a session works

1. **Plan and ground inline.** `spark` settles direction with you, reads existing `kb/` notes, and checks unfamiliar details with your session's own web tools before outlining.
2. **Draft.** Before writing or revising prose, `spark` loads `/writer-skill` and `/creative-writing-craft` (with writing principles and LLM writing habits), writing risky rewrites or competing takes into a separate draft (`work/drafts/` on local projects, or a Flow draft) while keeping notes, research, and direct edits straight in.
3. **Inline reread.** After a substantial draft or story-turning outline, `spark` rereads for physical sense, POV knowledge leaks, voice drift, and continuity, fixing mechanical slips and flagging taste or canon calls for you.
4. **Accept and update `kb/`.** When you're happy with the chapter (and move it in if it's in a separate draft), `spark` updates `kb/` directly — or prints the Markdown updates in chat on Claude.ai web so you can paste them into your Project.

## Getting a truly blind read or critique in `spark`

Because `spark` stays in one chat, it cannot unread your outline or twists. To run an isolated pass manually:

1. **Prep a clean copy** — ask `spark` to strip inline comments and internal links (using [`clean_read.py`](../skills/iceberg-method/resources/clean_read.py) on local projects, or by outputting a clean copy in chat on Claude.ai web), or gather only the POV-safe notes for one character.
2. **Spin up a separate session** — open a fresh terminal tab or chat that has none of your drafting history. **On Claude.ai web, open that fresh chat *outside* your Claude Project** (a chat inside the Project still loads your `kb/` spoilers).
3. **Run the isolated pass there:**
   - **Blind reader:** invoke [`/reader-sim`](../skills/reader-sim/SKILL.md) and pass only the clean chapter (plus any earlier chapters the reader needs) and target reader persona.
   - **POV character check:** invoke [`/character-sim`](../skills/character-sim/SKILL.md) and pass that character's sheet, what they know so far, and the scene you're testing.
   - **Fresh critique:** invoke [`/critic`](../skills/critic/SKILL.md) with the full chapter (inline comments intact).
   - **Cold redraft:** in a clean chat, pass only the scene brief and voice guide to draft a fresh take without seeing the old prose.
4. **Bring the notes back** to your main `spark` chat to decide what to revise.

*(Inside a `spark` agent session, subagent spawning is disabled by design. On apps that support subagents — Claude Code, Meridian CLI, Grok Build, OpenCode, Antigravity, unified Claude Desktop — open a normal chat or switch to [`muse`](muse.md) if you want `/reader-sim`, `/character-sim`, or `/critic` to spawn isolated sessions automatically.)*

## First prompts to try

- **Draft a scene fast:** *"Let's outline and draft scene 2 of chapter 1 using `kb/styles/voice.md`. Keep it in a separate draft and flag any spots where my protagonist knows something they shouldn't."*
- **Revise a rough draft:** *"Read my rough draft of chapter 3. Tell me where the pacing sags before touching a sentence, then revise in a separate draft."*
- **Voice calibration:** *"Run [`/style-creator`](../skills/style-creator/SKILL.md) on these two chapters I edited by hand so our next draft matches my rhythm."*
