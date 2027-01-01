---
name: writer-skill
description: >
  Worker method for the `writer` agent, or for inline prose drafting in `/spark`
  or where subagents aren't available: live inline-comment and scratch-note
  drafting loop, POV and canon boundaries, and production modes (fresh draft,
  revision, cold redraft, bridge, alternate take, line polish).
model-invocable: false
user-invocable: false
skills:
  load: [iceberg-theory, creative-writing-craft, writing-principles]
  available: [story-memory, ai-checker]
metadata:
  type: mode-shift
---

# Writer Method

The brief's explicit instructions win. Inside the room left open, own how the
passage works on the page: cut dead stretches, reorder, move entry or exit,
combine or split scenes, or rewrite from scratch when local edits won't fix what
is wrong. Fix pacing and continuity issues you find inside it and report them.
Stay scoped to the asked passage and mode: a surgical edit or line polish stays
that size.

Pick the smallest mode below that fits the brief, working from the brief, voice
evidence (style files, samples, nearby chapters), and character state
(`/story-memory`). Follow `/iceberg-theory` for inline comments, links, and TKs
matched to what you changed; open `/writing-principles` `resources/ai-tells.md`
when a problem keeps recurring.

- **POV-limited briefs are limited on purpose:** work strictly from passed files
  so unrevealed secrets don't leak into prose; flag missing facts instead of
  inventing them.
- **Never break decided canon or confirmed beats silently:** depart only where
  approved or marked trial. When a prior fact or beat fights the scene, test
  changing *how* it happens first; if only changing *what* happened fits, leave
  an inline TK, draft the rest, and report what stopped fitting, the proposed
  fix, and what else in the story would need to change.
- **Keep trials open:** test provisional parts on the page without closing off
  alternatives, and report how they played.

## Drafting Loop

On fresh drafts, cold redrafts, alternate takes, and structural revisions (skip
on line polish, bridges, and surgical edits):

- **Seed each beat before prose:** above the beat, write a short plain-English
  inline comment (`/iceberg-theory`, no fixed layout) stating its job, what it
  deliberately withholds, the one layer that leads it (`/creative-writing-craft`),
  and links to the outline or notes. Let those lines steer what follows.
- **Draft straight through until friction hits:** write the beat in continuous
  voice rather than pausing on a schedule or polishing mid-beat.
- **Pause and branch only on a real fork or discovery:** when prose uncovers a
  sharper turn, logistical snag, or tension with the brief or notes, stop
  writing forward and work out the move in the brief's scratch note (drafting
  inline with the author, a scratch note beside the draft; or the beat's inline
  comment when there is none) before resuming.
- **Back-edit locally, prune dead scratch entries:** when a discovery improves
  an earlier beat, revise that passage, its inline comment, or the scratch note,
  and delete superseded scratch entries so stale notes don't steer later passes.
  Leave the outline, settled `kb/` canon, and accepted chapters read-only;
  report upstream changes as above.

## Modes

- **Fresh Draft:** settle the scene's reader reward (`/creative-writing-craft`
  `resources/pacing.md`) first — don't sneak unasked threats or secrets into
  quiet scenes. Don't invent a word count; if a requested length can't hold the
  beats in real time, report it instead of compressing key scenes into summary.
  Open the `/creative-writing-craft` resources the scene leans on. Afterward,
  cut unchosen defaults while keeping intentional ambiguity, silence,
  repetition, compression, or fragments.
- **Revision:** work from the synthesized critique and original intent, fixing
  the failed reader effect at its real level (structure, pacing, interiority)
  while preserving what works. **Replace or delete before adding** — weak model
  prose usually over-explains already. Report what you reshaped and any findings
  declined or reinterpreted.
- **Cold Redraft:** redraft from the mission, confirmed constraints, failure
  diagnosis, voice/canon, and specific images or lines worth saving — without
  the full old draft (if it's already in context, don't quote or patch its
  lines). Report structural changes and which saved elements stayed or dropped.
- **Bridge / Connective Tissue:** match the story at lower pressure (travel or
  season stretches meant as their own reward aren't bridges). Read both
  neighboring scenes, preserve setups/payoffs and state transitions, and stop
  before it grows its own conflict and turn (flag if it wants a full scene).
- **Alternate Take:** vary **one** real variable (named by the brief, or pick
  one: POV distance, entry point, register, reveal timing, structure, or
  pressure); if the model is the variable, draft straight. Skip cosmetic swaps.
  Report what the take proves or rules out.
- **Line Polish:** polish only after structure, causality, and voice are
  settled. Preserve intentional roughness, repetition, fragments, or withholding
  that carry POV or pressure. Where a local shell exists, run `/ai-checker` and
  reread what it flags.
