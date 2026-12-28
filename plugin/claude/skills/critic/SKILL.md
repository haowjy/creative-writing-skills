---
name: critic
description: |
  Run an editorial and craft critique on a draft, premise, outline, or beat sheet: passes the full artifact (with inline comments), notes path, author intent, and story/research context to `critic`, or hands the bundle to a fresh chat with `/story-review` without subagents.
metadata:
  type: mode-shift
disable-model-invocation: true
---

# Critic Launcher

Diagnose a draft, premise, outline, or beat sheet across structure, character,
voice, prose, continuity, and facts (or narrow to one topic, edit level, or
`/creative-writing-skills:spine-rethink` teardown).

1. **Pass the full context (`/creative-writing-skills:story-memory` `resources/story-context.md`):**
   the full artifact with inline comments intact, notes output path, author
   intent, relevant story notes, and the research folder.
2. **Spawn `critic`:** on a host with subagents, spawn `critic` with that brief
   (it writes notes and margin comments and never edits the draft), then weigh
   its memo and findings yourself.
3. **Without subagents (skills-only hosts):** hand the user the brief and
   artifact to paste into a fresh chat with `/creative-writing-skills:story-review` and
   `/creative-writing-skills:writing-principles`.
