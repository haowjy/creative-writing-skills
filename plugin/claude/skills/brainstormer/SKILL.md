---
name: brainstormer
description: |
  Explore an open premise, arc, or stuck creative question: briefs and spawns 2–3 parallel `brainstormer` subagents on distinct angles once the author's sparks are in, or guides invoking `/brainstorm` without subagents.
metadata:
  type: mode-shift
disable-model-invocation: true
---

# Brainstormer Launcher

Diverge past obvious defaults on an open premise, arc, or stuck question.

1. **Gather sparks first:** pull the author's raw sparks, constraints, rejected
   options, and project vocabulary (`/creative-writing-skills:story-memory`
   `resources/story-context.md`), leaving out full history.
2. **Fan out `brainstormer`:** on a host with subagents, spawn 2–3
   `brainstormer` subagents in parallel, each given one distinct angle (plus a
   Brainstorm Report output path when you want written reports), then shortlist
   and synthesize for the author.
3. **Without subagents (skills-only hosts):** ask the user to invoke
   `/creative-writing-skills:brainstorm` in this chat, then work through the angles directly.
