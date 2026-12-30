← [Creative Writing Skills](../README.md)

# Writing Loop (Autonomous Review & Repair)

By default, [`muse`](muse.md) and [`press`](press.md) stop after each draft and wait for your call. When you want the system to draft (or revise), test with blind readers and critics, and fix objective defects on its own before you read, invoke [`/writing-loop`](../skills/writing-loop/SKILL.md).

*(Requires a host that supports subagents — Meridian CLI, Meridian Flow, Claude Code, Grok Build, OpenCode, Antigravity, or unified Claude Desktop. Haven't installed the package yet? See the [Install guide](install.md).)*

## What `/writing-loop` works on

Any writing artifact:
- **Fiction:** a chapter, scene, outline, beat sheet, premise, pitch, or world/character doc.
- **Nonfiction:** an article, essay, README, tutorial, explainer, or research piece.

## How a loop runs

Invoking `/writing-loop` is your go-ahead to run without pausing between rounds. It states its plan first (target artifact, what stays fixed vs. open, which reviewers and models it will run, and the round cap — **2 rounds** by default), then runs:

1. **Pre-flight check (once, outside the round cap):**
   - For new fiction chapters, confirms a terse beat outline exists and runs one blind `reader-sim` + `critic` check on the outline (plus `character-sim` if a character's voice or motive is untested) before drafting prose.
   - For nonfiction, settles the reader job and five levers ([Using `press`](press.md)).
   - Pauses only if pre-flight uncovers a hole that requires changing confirmed canon or story direction.
2. **Draft or revise in a separate draft:** All rounds stay in one separate draft (`work/drafts/` on local projects, or a Flow draft). Your real file stays untouched until you accept it.
3. **Independent review round:** Every reviewer in a round reads the exact same version:
   - **Chapters / scenes:** blind `reader-sim` (clean `prose` copy stripped by [`clean_read.py`](../skills/iceberg-theory/resources/clean_read.py)) + `critic` (full file with inline comments intact per [`iceberg-theory`](iceberg-theory.md)). If a reaction feels stiff or plot-forced, `character-sim` runs before repairing.
   - **Nonfiction:** `cold-reader` (for comprehension) + blind `reader-sim` (for the target reader).
4. **Targeted repair (or cold redraft):** Fixes objective defects — continuity breaks, leaked secrets, confusing blocking, unbacked claims. If revisions oscillate between surface swaps and bolted-on excuses, it stops patching lines and runs a fresh-context **cold redraft** from the brief instead.
5. **Automatic stop & handback:** The loop stops as soon as whichever comes first:
   - Only taste, emphasis, voice, direction, or canon calls remain.
   - The round cap is spent (default 2 rounds).
   - Another pass stops improving the artifact.

You get back the separate draft, a short summary of what changed across rounds, any open defects, and the taste/direction calls left for you.

## Prompts to try

- **Chapter from an outline:** *"Run `/writing-loop` on chapter 5 from `.context/05-outline.md` (2 rounds max). Keep Kat's secret about the ring hidden."*
- **Polish a rough draft:** *"Run `/writing-loop` on `chapters/03-the-bridge.md` — fix continuity and pacing drags, stop once only voice calls remain."*
- **Nonfiction overhaul:** *"Run `/writing-loop` on `docs/architecture.md` for a first-time contributor audience."*

## When NOT to use `/writing-loop`

- You only want a single draft or a one-off review (just ask `muse`/`press`, or spawn `/reader-sim` or `/critic` directly).
- You want to rough-draft a whole multi-chapter arc without stopping to polish each chapter (see [`/arc-loop`](../skills/arc-loop/SKILL.md), *experimental*).
- You're on a skills-only host with no subagents (Claude.ai web chat or Codex native plugin) — use [`spark`](spark.md) and spin up manual blind passes instead.

See the full skill specification in [`skills/writing-loop/SKILL.md`](../skills/writing-loop/SKILL.md).
