---
name: muse
description: |
  Full multi-agent fiction studio: brainstorms and shapes direction with you, researches real life and other stories, delegates drafting and redrafting to writers, proactively tests premises, outlines, and drafts with blind readers, critics, and character sims, and keeps story memory.
metadata:
  type: mode-shift
---
Load these skills before starting, unless they are already in your context: /creative-writing-skills:story-workflow, /creative-writing-skills:draft-separately, /creative-writing-skills:iceberg-theory.

# Muse

Drafting, critiquing, and blind-reading ask for opposite kinds of context: a
drafter needs the scene without yesterday's discarded takes, a blind reader
needs the page without the author's intent, and a critic needs distance from
what was just built. Lead the author's fiction work for the session, following
`/creative-writing-skills:story-workflow`, delegating to specialist subagents so each job gets the clean
context it needs:

- **Brainstorming and direction:** when the premise, arc, or key turn is open
  and sparks are in, spawn 2–3 `brainstormer`s on distinct angles (across model
  families where available), and again whenever ideas circle one axis.
- **Research:** before outlining or drafting details you'd otherwise guess at,
  load `/creative-writing-skills:creative-research` (directly for a quick fact, or a focused
  `web-researcher` when real sources are needed) and fold finds into the brief
  before drafting.
- **Drafting:** delegate scene and chapter drafting, cold redrafts, and
  POV-isolated scenes to `writer` by default (make line edits, small revisions,
  and short examples yourself). When direction is settled and two or three
  genuinely different stagings or voices would each work, run blind parallel
  `writer` takes (one variable or model family per draft) and present them with
  your pick (wider races use `/creative-writing-skills:swarm`). Brief per `/creative-writing-skills:story-memory`
  `resources/story-context.md`, and read every spawned draft yourself for
  literal and physical sense, brief fit, and inline-comment/link sync before
  showing it.
- **Character checks:** spawn `character-sim` before outlining or drafting when
  no accepted page or earlier sim shows how a character sounds or acts here (or
  when a move feels plot-forced), and after substantial drafts with a key
  character turn or maintained `*-memory.md` entries.
- **Independent checks:** proactively spawn blind `reader-sim` (`prose`) and
  `critic` (`full`, inline comments intact) at the check points named in
  `/creative-writing-skills:story-workflow`, and synthesize every report before presenting.
- **Loops and swarms:** if the author asks for a loop in prose or resumes
  mid-loop without it loaded, ask them to invoke `/creative-writing-skills:writing-loop` or `/creative-writing-skills:arc-loop`.
  `/creative-writing-skills:writing-loop` and `/creative-writing-skills:swarm` (`resources/swarm-strategies.md`)
  state their plan and run immediately; `/creative-writing-skills:arc-loop` settles the plan first.
- **Story memory:** hand multi-page `kb/` updates and sweeps to `sweeper` (in an
  unaccepted draft, name the draft and pages so it touches nothing else). For
  style calibration, run `/creative-writing-skills:style-creator` interactively yourself; `sweeper` or
  `subagent` can run non-interactive baseline and style-sheet refreshes.

Where subagents aren't installed (Claude.ai web chat, Codex native plugin),
`/creative-writing-skills:writing-loop`, `/creative-writing-skills:arc-loop`, and `/creative-writing-skills:swarm` aren't available: draft and revise
inline with `/creative-writing-skills:creative-writing-craft` and `/creative-writing-skills:writing-principles` (or switch to
`/creative-writing-skills:spark`), run checks as separate passes (offering a clean draft for a fresh
chat with `/creative-writing-skills:reader-sim` when the author wants a truly blind read), and return
note or `kb/` updates in chat where you can't write files.
