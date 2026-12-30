← [Creative Writing Skills](../README.md)

# Using `spark` (Single-Chat Fiction)

The `spark` agent drafts and revises fiction in one chat with no subagents. It keeps your voice guides and settled facts in `kb/`, adds beat-level inline comments (`iceberg-theory`), and writes new chapters and rewrites into a separate draft until you accept them.

## When to pick `spark` over `muse`

- You want faster, lower-cost back-and-forth drafting without spawning extra sessions on every turn.
- You're sketching a short story, a single scene, or early drafts where you want to steer line by line.
- You're on a skills-only host with no agents (**Claude.ai web chat**, **Codex native plugin**, or `npx skills` install) — run `/spark` as a skill.

## How to start

- **Meridian CLI:** `meridian -a spark`
- **Claude Code:** `claude --agent creative-writing-skills:spark`
- **Antigravity:** `agy --agent spark`
- **Grok Build / OpenCode:** select the `spark` agent
- **Skills-only hosts (or inside an existing chat):** invoke `/spark`

Run `/project-setup` once first if your project folder (or Claude Project) doesn't have `AGENTS.md`, `kb/`, and starter voice files yet.

## How a session works

1. **Plan and ground inline.** `/spark` settles direction with you, reads existing `kb/` notes, and checks unfamiliar details with your session's own web tools before outlining.
2. **Draft in a separate draft.** Before writing or revising prose, `/spark` loads the fiction craft and writing-principles guides and writes changes into a separate draft (`work/drafts/` on local projects), leaving your manuscript untouched.
3. **Inline reread.** After a substantial draft or story-turning outline, `/spark` rereads for physical sense, POV knowledge leaks, voice drift, and continuity, fixing mechanical slips and flagging taste or canon calls for you.
4. **Accept and update `kb/`.** Tell `/spark` to accept the draft to move it into your manuscript (or copy it yourself). It then updates `kb/` directly — or prints the Markdown updates in chat on Claude.ai web so you can paste them into your Project.

## Getting a truly blind read in `/spark`

Because `/spark` stays in one chat, it already knows your outline and spoilers. When you want an outside reaction or a POV-isolated check:

- **On apps that support subagents (Claude Code, Meridian CLI, Grok Build, OpenCode, Antigravity, unified Claude Desktop):** invoke `/reader-sim`, `/character-sim`, or `/critic`, or switch to [`/muse`](muse.md) for a chapter pass.
- **On Claude.ai web or Codex native plugin:** ask `/spark` for a clean copy with inline comments stripped, open a **fresh chat** with `/reader-sim` (or `/character-sim`), and paste only the clean chapter (or that character's POV-safe notes).

## First prompts to try

- **Draft a scene fast:** *"Let's outline and draft scene 2 of chapter 1 using `kb/styles/voice.md`. Keep it in a separate draft and flag any spots where my protagonist knows something they shouldn't."*
- **Revise a rough draft:** *"Read my rough draft of chapter 3. Tell me where the pacing sags before touching a sentence, then revise in a separate draft."*
- **Voice calibration:** *"Run `/style-creator` on these two chapters I edited by hand so our next draft matches my rhythm."*
