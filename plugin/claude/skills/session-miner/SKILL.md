---
name: session-miner
description: |
  Mine past conversations for verbatim human quotes on a question: briefs and spawns `session-miner`, or guides invoking `/session-miner-skill` without subagents.
metadata:
  type: mode-shift
disable-model-invocation: true
---

# Session Miner Launcher

Recover what the human actually said in earlier sessions.

1. **Pass the question and scope:** state the exact question and any known
   session, spawn, or work refs that narrow where to look.
2. **Spawn `session-miner`:** on a host with subagents, spawn `session-miner`
   with that brief, then open the returned cursors yourself when surrounding
   context matters.
3. **Without subagents (skills-only hosts):** ask the user to invoke
   `/creative-writing-skills:session-miner-skill` in this chat, then search the transcripts.
