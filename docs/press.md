← [Creative Writing Skills](../README.md)

# Using `press` (Nonfiction)

The [`press`](../agents/press.md) agent is an AI nonfiction writing partner you run inside Claude Code, Claude.ai, Meridian CLI, and similar tools for articles, essays, profiles, speeches, docs, READMEs, explainers, tutorials, reviews, and research pieces.

## Install & start

Haven't installed the package yet? See the **[Install guide](install.md)** (native plugins, zero-install Mars CLI, Claude.ai, or `npx skills`).

Once installed, launch `press` in your repo or writing folder (no upfront setup required; run [`/project-setup`](../skills/project-setup/SKILL.md) only if you want a dedicated `kb/` and voice folder):

- **Meridian CLI:** `meridian -a press`
- **Claude Code:** `claude --agent creative-writing-skills:press` (native plugin) or `claude --agent press` (installed via Mars CLI)
- **Antigravity:** `agy --agent press`
- **Grok Build / OpenCode / unified Claude Desktop:** select the `press` agent
- **Skills-only hosts (Claude.ai web, Codex native plugin, or `npx skills` — or inside an existing chat):** invoke `/press` as a skill

## How a piece moves through `press`

1. **Set the reader job and five levers before drafting.** `press` starts from what the reader came to do and what they already know, then settles five choices with you before writing prose:
   - **Where the point lands:** up front for docs, briefs, and how-tos; earned late for exploratory essays; alternating between what is and what could be for speeches.
   - **What pulls the reader forward:** a task to finish, an open question, anecdote paired with reflection, or contrast.
   - **What earns belief:** numbers, primary code or docs, direct quotes, or lived scenes (never invented anecdotes).
   - **Distance and proportion:** walking through one worked example in full vs. summarizing several briefly, while keeping one reader job in charge.
   - **Stance and voice:** guide, peer thinking aloud, witness, or critic, optionally matched to your past writing via [`/style-creator`](../skills/style-creator/SKILL.md).
2. **Read primary sources firsthand.** When writing about code, docs, or another work, `press` reads the primary files and runs documented commands rather than trusting summaries. Factual claims, figures, and quotes (including ones you bring in chat) are checked against primary sources and stored in separate source notes (in the project's research folder rather than scattered untracked in a code repo's root); risky or competing rewrites of settled files stay in a separate draft until you accept them.
3. **Revise structure before polishing sentences.** `press` checks whether the piece does its reader job and whether the evidence holds before touching line craft. After edits, it compares before and after so first-person pronouns and sharp conclusions don't silently drift toward fence-sitting.
4. **Fresh-eyes check before you ship.**
   - **On apps that support subagents (Claude Code, Meridian CLI, Grok Build, OpenCode, Antigravity, unified Claude Desktop):** `press` spawns [`cold-reader`](../plugin/claude/skills/cold-reader/SKILL.md) on docs, READMEs, tutorials, and explainers (flagging where a stranger stalls), or blind [`reader-sim`](../skills/reader-sim/SKILL.md) on essays, articles, speeches, and reviews (reporting where a target reader loses interest or trust), plus [`/ai-checker`](../plugin/claude/skills/ai-checker/SKILL.md) where a shell is available.
   - **On Claude.ai web, Codex native plugin, or `npx skills` (no subagents):** ask `press` for a clean draft (with any inline working comments stripped), open a **fresh chat** with `/cold-reader` or `/reader-sim`, and paste only the clean draft and target reader.

## Example

Read **[Engineering Creative Writing](https://www.meridian-flow.com/blog/engineering-creative-writing)** for a published technical essay written with `press` (this repository's [`README.md`](../README.md) was reworked with `press` too).

## First prompts to try

- **Technical essay or blog post:** *"I want to write a 1,500-word essay on why most agent benchmarks miss real-world failure modes. Here are my raw notes. Help me settle the reader, angle, and outline before drafting."*
- **README or docs overhaul:** *"Rework `README.md` so a first-time reader understands what this project does and can run a working example in 30 seconds. Verify every command against the repo and spawn `/cold-reader` before showing me the draft."*
- **Edit your own draft without losing your voice:** *"Tighten this postmortem for clarity and cut repetition, but keep my first-person voice and conclusions intact. Flag any claims that aren't backed by the incident log."*

## Commands to call directly in `press`

Call [`/cold-reader`](../plugin/claude/skills/cold-reader/SKILL.md), [`/reader-sim`](../skills/reader-sim/SKILL.md), [`/rethink`](../skills/rethink/SKILL.md), [`/llm-writing`](../plugin/claude/skills/llm-writing/SKILL.md) (focused doc/README tightening), [`/style-creator`](../skills/style-creator/SKILL.md), [`/iceberg-method`](iceberg-method.md) (inline working notes & clean reads), [`/ai-checker`](../plugin/claude/skills/ai-checker/SKILL.md), or [`/writing-loop`](writing-loop.md) (autonomous review/repair loop) whenever you want a focused pass (see the [commands table](../README.md#commands-you-invoke) or [docs/skills.md](skills.md)).
