---
name: cold-reader
description: |
  Run a cold read on durable text (KB pages, AGENTS.md, docs, PR bodies, prompts): strips work context and spawns `cold-reader`, or runs `/cold-reader-skill` in a fresh chat without subagents.
metadata:
  type: mode-shift
disable-model-invocation: true
---

# Cold Reader Launcher

Check durable prose with a reader who wasn't part of the work (`/creative-writing-skills:llm-writing`
`resources/cold-read.md`).

1. **Keep the brief clean:** pass **only** the file paths, who reads each page,
   and what that reader already knows. Leave out any summary of the work,
   reasons for the changes, or work-local labels (even as examples).
2. **Spawn `cold-reader`:** on a host with subagents, spawn `cold-reader` with
   that clean brief, then judge each finding yourself (acting on findings per
   `/creative-writing-skills:llm-writing` `resources/cold-read.md`).
3. **Without subagents (skills-only hosts):** if this chat already has only the
   pages and target reader (no prior work context), load `/creative-writing-skills:cold-reader-skill`
   directly and run the cold read here. Otherwise hand the user the pages and
   target reader to paste into a fresh chat with `/creative-writing-skills:cold-reader`.
