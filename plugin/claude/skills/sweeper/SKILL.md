---
name: sweeper
description: |
  Organize project memory after work finishes or settles choices or research: briefs and spawns `sweeper` by default, hands off an interactive `sweeper` session via `/handoff` when requested, or runs `/sweeper-skill` inline where subagents aren't available.
metadata:
  type: mode-shift
disable-model-invocation: true
---

# Sweeper Launcher

Delegate project-memory capture, research filing, work-directory tidying, or a
docs-tree sweep to `sweeper`.

1. **Pass what it needs:** the work and session refs, any scratch folders the
   work used, what changed or was settled, and the exact KB, research, or docs
   trees to update or sweep.
2. **Spawn `sweeper` (default):** on a host with subagents, spawn `sweeper`
   with that brief, then review its report (changes, cold-read findings,
   contradictions, and gaps) and handle any push it leaves to you. If the user
   asks for a session they can steer, use `/creative-writing-skills:handoff` to brief `sweeper`
   instead.
3. **Without subagents (skills-only hosts):** load `/creative-writing-skills:sweeper-skill` directly in
   this chat (it pulls in `/creative-writing-skills:kb-capture`, `/creative-writing-skills:qi-maintenance`, and `/creative-writing-skills:llm-writing`)
   and run the update. Give the user the changed pages and target reader to
   paste into a fresh chat with `/creative-writing-skills:cold-reader`, and report the pages as not
   cold-read until that comes back.
