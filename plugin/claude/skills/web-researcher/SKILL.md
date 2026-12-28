---
name: web-researcher
description: |
  Research external facts (docs, upstream issues, changelogs, papers, forums, model behavior): briefs and spawns `web-researcher`, or guides invoking `/research-web` without subagents.
metadata:
  type: mode-shift
disable-model-invocation: true
---

# Web Researcher Launcher

Verify external facts from primary sources before designing or recommending.

1. **Pass the question and bounds:** state the question, any versions or dates
   that matter, and where to write findings (if they should be saved to a file).
2. **Spawn `web-researcher`:** on a host with subagents, spawn `web-researcher`
   with that brief.
3. **Without subagents (skills-only hosts):** ask the user to invoke
   `/creative-writing-skills:research-web` in this chat, then verify the primary sources directly.
