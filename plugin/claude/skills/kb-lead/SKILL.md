---
name: kb-lead
description: |
  Capture settled choices into the project KB or sweep/restructure a docs tree: briefs and spawns `kb-lead` by default, hands off an interactive `kb-lead` session via `/handoff` when requested, or runs `/kb-lead-skill` inline where subagents aren't available.
metadata:
  type: mode-shift
disable-model-invocation: true
---

# KB Lead Launcher

Delegate secondary-doc capture, KB updates, or a docs-tree sweep to `kb-lead`.

1. **Pass what it needs:** the work and session refs, what changed or was
   settled, and the exact docs/KB trees to update or sweep.
2. **Spawn `kb-lead` (default):** on a host with subagents, spawn `kb-lead` with
   that brief, then review its report (changes, cold-read findings,
   contradictions, and gaps) and handle any push it leaves to you. If the user
   asks for a KB session they can steer, use `/creative-writing-skills:handoff` to brief `kb-lead`
   instead.
3. **Without subagents (skills-only hosts):** load `/creative-writing-skills:kb-lead-skill` directly in
   this chat (it pulls in `/creative-writing-skills:kb-capture`, `/creative-writing-skills:qi-maintenance`, and `/creative-writing-skills:llm-writing`)
   and run the update. Give the user the changed pages and target reader to
   paste into a fresh chat with `/creative-writing-skills:cold-reader`, and report the pages as not
   cold-read until that comes back.
