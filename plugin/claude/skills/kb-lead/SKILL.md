---
name: kb-lead
description: |
  Capture settled choices into the project KB or sweep/restructure a docs tree: briefs and spawns `kb-lead`, or guides invoking `/kb-lead-skill` where subagents aren't available.
metadata:
  type: mode-shift
disable-model-invocation: true
---

# KB Lead Launcher

Delegate secondary-doc capture, KB updates, or a docs-tree sweep to `kb-lead`.

1. **Pass what it needs:** the work and session refs, what changed or was
   settled, and the exact docs/KB trees to update or sweep.
2. **Spawn `kb-lead`:** on a host with subagents, spawn `kb-lead` with that
   brief, then review its report (changes, cold-read findings, contradictions,
   and gaps) and handle any push it leaves to you.
3. **Without subagents (skills-only hosts):** ask the user to invoke
   `/creative-writing-skills:kb-lead-skill`, `/creative-writing-skills:kb-capture`, `/creative-writing-skills:qi-maintenance`, and `/creative-writing-skills:llm-writing` in
   this chat, then run the update. Give the user the changed pages for a cold
   read in a fresh chat (`/creative-writing-skills:cold-reader-skill` and `/creative-writing-skills:llm-writing`), and report
   the pages as not cold-read until that comes back.
