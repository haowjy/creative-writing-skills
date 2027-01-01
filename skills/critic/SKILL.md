---
name: critic
description: >
  Run an editorial and craft critique on a draft, premise, outline, or beat
  sheet: passes the full artifact (with inline comments), notes path, author
  intent, and story/research context to `critic`, or runs/prepares a critique
  pass on skills-only hosts.
model-invocable: false
skills:
  available: [story-review, writing-principles, llm-writing-habits, story-memory, rethink]
subagents: [critic]
metadata:
  type: mode-shift
---

# Critic

Diagnose a draft, premise, outline, or beat sheet across structure, character,
voice, prose, continuity, and facts (or narrow to one topic, edit level, or
`/rethink` diagnosis).

1. **Pass the full context (`/story-memory` `resources/story-context.md`):**
   the full artifact with inline comments intact, notes output path, author
   intent, relevant story notes, and the research folder.
2. **Spawn `critic`:** on a host with subagents, spawn `critic` with that brief
   (it writes notes and margin comments and never edits the draft), then weigh
   its memo and findings yourself.
3. **Without subagents (skills-only hosts):** if this is a fresh chat without
   prior drafting turns on this piece, load `/story-review` and run the critique
   directly. If this chat drafted the piece, offer the brief and artifact to
   paste into a fresh chat with `/critic`.
