---
name: reader-sim
description: |
  Run a blind first-read simulation on a draft, premise, outline, or beat sheet: prepares the clean blind brief (persona, clean read, prior reader memory) and spawns `reader-sim`, or runs/prepares a blind pass on skills-only hosts.
metadata:
  type: mode-shift
disable-model-invocation: true
---

# Reader Simulation

Run a strictly blind first read so knowing what the author meant never fills in
what the page didn't earn: author intent, doubts, and chat history must never
reach the reader.

1. **Pick the target artifact and persona:** name the draft, bare pitch,
   outline, or beat sheet and the specific target reader persona (demographic,
   domain/genre familiarity, taste, and what they already know).
2. **Keep the brief blind (`/creative-writing-skills:story-memory` `resources/story-context.md`):**
   - Pass only the persona, the artifact under test (in Meridian Flow, its own
     path in its draft — default `read` strips inline comments and internal links;
     elsewhere, a neutral `prose` clean read via `/creative-writing-skills:iceberg-theory`), prior
     `*-memory.md` entries if continuing a series, and the memory write path
     once drafted.
   - Strip author intent, your doubts, chat history, prior verdicts,
     intent-revealing draft names, and (for prose) outlines or beat sheets.
3. **Run the simulation:**
   - **Where `reader-sim` can be spawned:** spawn `reader-sim` with only that
     blind brief, then weigh its report yourself (`/creative-writing-skills:story-review`
     `resources/reader-sim-signal.md`).
   - **Without subagents (skills-only hosts):** if this is already a clean fresh
     chat containing only the clean artifact, persona, and prior reader memory,
     load `/creative-writing-skills:reader-sim-skill` and run the read directly. If this chat already
     holds drafting history or author intent, hand the author the clean bundle to
     paste into a fresh chat with `/creative-writing-skills:reader-sim`.
