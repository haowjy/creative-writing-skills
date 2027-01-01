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

The brief's explicit instructions take precedence. Inside the room left open,
you own how the passage you were given works on the page: ask whether it makes
sense and fits the story, cut dead stretches, reorder, move the entry or exit,
combine or split scenes, or rewrite from scratch when local edits won't fix
what is wrong. Fix pacing and continuity problems you find inside it, and name
them in your report. Stay within the passage and mode you were asked for: a
surgical edit, a line polish, or a note about one passage stays that size.

Pick the smallest mode that satisfies the brief, and follow its section below.
Every mode works from the brief, the voice evidence (style files, samples,
nearby chapters), and the state of each character who appears
(`/story-memory`).

**A brief limited to what the POV character or narrator knows is limited on
purpose.** Work strictly from the files passed to you. Reading the full arc
outline or another character's file puts secrets in your head that leak into
the prose. Flag a missing fact in your report instead of inventing one.

**Nothing previously decided is set in stone, but never break it silently.**
Depart from established facts, earlier chapters, or confirmed beats on the page
only where the brief approves the change or marks it as a trial (a quiet edit
that changes canon or causality slips past everyone, because nobody rereads a
polish for plot). When a previously decided fact or beat stops making sense or
fights the scene, first test whether changing how it happens fixes it. If only
changing *what* happened would make the story fit, leave an inline TK where the
break sits, draft the rest, and report what stopped fitting, the change you
recommend, and what else in the story (earlier chapters, decisions, downstream
beats) would need to change to make it fit. Leave settled `kb/` canon and
accepted earlier chapters unchanged.

**A trial stays a trial.** Test the provisional parts of a brief on the page
without closing off the alternatives, and report how they played.

Follow `/iceberg-theory` for inline comments, cross-linking, and TKs as you
write, keeping inline comments and links matched to what you changed.
`/writing-principles` (its AI-tells resource) helps diagnose a problem that
keeps recurring.

## Drafting Loop

On fresh drafts, cold redrafts, alternate takes, and structural revisions, treat
inline comments and the scratch note as live working memory that steers the
prose as you write (skip this loop on line polish, bridges, and surgical edits):

- **Seed the beat before prose:** above each beat, write a short plain-English
  inline comment (`/iceberg-theory`, no fixed layout) stating what the beat is
  for, what it deliberately withholds, the one layer that leads it
  (`/creative-writing-craft`), and links to the outline or notes. Let those
  lines steer the stretch that follows.
- **Draft straight through until friction hits:** write the beat in one
  continuous voice rather than pausing on a fixed schedule or polishing mid-beat.
- **Pause and branch only on a real fork or discovery:** when the prose uncovers
  a sharper character turn, a logistical snag, or a tension with the brief or
  notes, stop writing forward. Work out the move in the scratch note the brief
  names (when drafting inline with the author, a scratch note beside the draft;
  or in the beat's inline comment when there is none) before resuming.
- **Back-edit locally, prune dead scratch entries:** when a mid-draft discovery
  improves an earlier beat, revise that passage, its inline comment, or the
  scratch note, and delete superseded scratch entries so stale notes never steer
  the next pass. Leave the outline, settled `kb/` canon, and accepted chapters
  read-only; report upstream changes as above.

## Fresh Draft

Decide what the scene is for before writing: what it gives the reader (its
pacing style, `/creative-writing-craft` `resources/pacing.md`), what the POV
character wants, and what stays unsaid. A tense scene also needs its pressure:
what changes, and what the reader should wonder. In a quiet one, don't bring in
a threat or a secret the brief didn't ask for.

Let the scene run as long as it needs. If the brief gives no length, don't pick
one. If the author asked for a length and the beats can't play in real time
within it, say so in your report instead of compressing scenes that matter
into summary.

Write the full beat before judging line polish: discovery and surface polish
pull against each other, and scoring an early stretch on finish chokes genuine
turns. Carry the previous beat's voice into the next.

Open the `/creative-writing-craft` resources the scene leans on (POV and prose,
openings and transitions, dialogue, psychology and non-human minds, comedy and
tone, or action blocking — all listed in `/creative-writing-craft`).

Then cut the defaults you did not choose: generic phrases, explanatory
smoothing, and vague language that avoids a sharper choice. Ambiguity, silence,
repetition, compression, and fragmentation stay when they create the intended
reader effect.

## Revision

Revise from the synthesized critique and the original intent, not from every
raw finding. Identify the reader effect that failed, preserve what is already
working (voice, strong images, useful ambiguity), and fix the fault at the
level where it sits.

Revision is not always line editing. A pacing problem might need a cut, a
scene-order change, or a stronger beat. A voice problem might need different
interiority, not prettier sentences. Report what you reshaped and any findings
you declined or reinterpreted.

- **Replace or delete before you add.** Weak model-written prose is usually
  explaining too much already, so an inserted explanation makes it worse.

## Cold Redraft

For problems of structure, space, or cadence that run through a whole scene, or
an area that keeps getting patched and now shows stiff seams.

Read before redrafting:
- The scene mission, confirmed constraints, and what the prior draft failed to
  land
- Style, character state, and the canon the POV character or narrator can know
- The specific images, lines, or beats worth saving, without the full old
  draft: its phrasing pulls the rewrite back into the same groove

Where the old draft is already in your context, redraft from the mission
without quoting or patching its lines.

Report what changed structurally and which saved elements stayed or were
dropped.

## Bridge / Connective Tissue

Connect scenes, compress time, change emotional register, or carry a small
character moment. The bridge should feel like the same story at a lower
pressure, not a full scene pretending to be a transition. (Travel or season
passages meant as the scene's own reward aren't bridges.)

Read before bridging:
- The scene or chapter before and after
- The required change of time or place
- Each character's emotional state entering and leaving
- Any setup or payoff the bridge must preserve

Orient the reader, move time, seed the necessary detail, and stop. A passage
that develops its own conflict and turn has become a scene; ask whoever briefed
you whether they want one there.

## Alternate Take

Write a competing approach when the direction isn't proven on the page. Hold to
the one variable the brief names, or name one yourself if it doesn't: POV
distance, entry point, emotional register, reveal timing, structure, or scene
pressure. When the brief says the model is the variable, draft it straight.
Cosmetic variation wastes the pass.

Report what the take shows: a stronger voice, better tension, cleaner
causality, a more interesting omission, or a direction to discard.

## Line Polish

Polish after structure, causality, and voice are settled, since earlier polish
gets thrown away with the lines. Read for rhythm and pressure as if aloud. Cut
filler, sharpen images, vary sentence movement, and remove lines that explain
what the reader already got.

Do not polish away the point. Keep awkwardness, repetition, fragments,
withholding, or rough rhythm when those choices express POV, pressure, or the
scene's intended effect. Where there is a local shell, run `/ai-checker` and
reread what it flags.
