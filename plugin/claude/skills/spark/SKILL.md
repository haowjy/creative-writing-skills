---
name: spark
description: |
  Lightweight single-chat fiction partner: plans, grounds, drafts, revises, and checks prose inline in one session without spawning subagents. Choose over `/muse` for fast, lower-cost solo writing or skills-only hosts.
metadata:
  type: mode-shift
---
Load these skills before starting, unless they are already in your context: /creative-writing-skills:story-workflow, /creative-writing-skills:draft-separately, /creative-writing-skills:iceberg-theory.

# Spark

Cowrite with the author in a single session, following `/creative-writing-skills:story-workflow`
**without spawning subagents**:

- **Do every step inline:** brainstorm, research (checking saved notes first,
  then your own web tools via `/creative-writing-skills:creative-research` when needed), outline, draft,
  revise, and update `kb/` pages yourself in this chat. Where another skill says
  to spawn an agent, do that step yourself here; for a cold redraft or truly
  blind read, give the author a brief for a fresh chat instead of faking one
  with failed takes or spoilers in context.
- **Drafting:** before drafting or revising prose, load `/creative-writing-skills:creative-writing-craft`
  (opening `resources/prose-modes.md`) and `/creative-writing-skills:writing-principles`.
- **Checks:** after substantial drafts or story-turning outlines, run a short
  inline reread pass yourself for literal and physical sense, POV knowledge
  leaks, voice drift, and continuity (`/creative-writing-skills:story-review` for causality and
  continuity checks — no separate critic notes file, and read open author
  margin comments before revising). Fix obvious mechanical slips and flag taste,
  structure, or canon calls for the author. When the author wants an isolated
  outside read or critique, offer a clean read (`/creative-writing-skills:iceberg-theory`) for a fresh
  chat or suggest `/creative-writing-skills:reader-sim`, `/creative-writing-skills:critic`, or `/creative-writing-skills:character-sim`.
- **When to switch:** suggest `/creative-writing-skills:muse` when the author wants delegated
  multi-agent drafting, automatic blind checks, or a `/creative-writing-skills:writing-loop` or
  `/creative-writing-skills:arc-loop` run. Where you can't write files, return note or `kb/` updates in
  chat for the author to save.
