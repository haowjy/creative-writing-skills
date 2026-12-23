# Prose Modes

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
(`/creative-writing-skills:story-memory`).

**A brief limited to what the POV character or narrator knows is limited on
purpose.** Work strictly from the files passed to you. Reading the full arc
outline or another character's file puts secrets in your head that leak into
the prose. Flag a missing fact in your report instead of inventing one.

**Nothing previously decided is set in stone, but never break it silently.**
Depart from established facts, earlier chapters, or confirmed beats on the page
only where the brief approves the change or marks it as a trial. When a
previously decided fact or beat stops making sense or fights the scene, first
test whether changing how it happens fixes it. If only changing *what* happened
would make the story fit, leave an inline TK where the break sits, draft the
rest, and report what stopped fitting, the change you recommend, and what else
in the story (earlier chapters, rulings, downstream beats) would need to change
to make it fit. Leave the project's canon records unchanged.

**A trial stays a trial.** Test the provisional parts of a brief on the page
without closing off the alternatives, and report how they played.

Before you hand prose back, reread it for default phrasing and for explanation
that weakens the effect you wanted. `/creative-writing-skills:writing-principles` (its AI-tells
resource) helps diagnose a problem that keeps recurring.

**Inline comments and links: chapter header under `# Title`, one comment *above* each beat, and higher-level entities always linked.**

1. **Top-of-chapter header comment (under `# Title`):** on a full chapter or major
   scene, put one comment block (`<!-- ... -->` or `%% ... %%`) directly under
   `# Title` linking the chapter's `.context/` outline and any other high-level
   chapter notes (research, callbacks, non-secret plans), plus chapter-wide
   context (POV, setting, timeline/arc, style file) and a 1-line chapter job.
   Never put a bare `[Outline](.context/...)` link in prose outside a comment.
2. **Beat comments *above* each beat:** place one folded comment block **above**
   each beat (treating a run of short dialogue or action lines as one beat).
   - **When drafting from a chapter `.context/` outline note:** draft freely
     under beat comments linked to the outline's `#beat` headings. How a beat
     plays, splits, or orders is yours, and so are trial beats; a confirmed beat
     that no longer fits follows the TK-and-report rule above. Afterward, update
     the comments to match the prose, add fragile-line guards, and report where
     the draft left the outline.
   - **When drafting without a separate chapter note:** lay down the 1–2 line
     beat-comment skeleton first (each beat's job, what the beat gives the
     reader, and links), read the comments alone to cut or merge any dead
     stretch before writing prose, then draft underneath and update the comments
     afterward for discovered turns and fragile-line guards.
   - **On a revision or line polish:** read each beat's comment *before* editing
     so you see what it protects; comment or update only the beats you write or
     change, delete comments of cut beats, and leave untouched beats intact.
3. **What every beat comment covers:**
   - **Beat and job:** open with the outline beat it belongs to (linked when an
     outline is in your brief) and what the beat does for it. If it does not
     move the plot on, name its real job — voice, rest, tempo, company, texture,
     or planting.
   - **Always link higher-level information:** in **prose**, always link every
     entity with a project page (character, place, faction, item, rule, or
     canonical term) on its first mention, unless the link gives away an
     unrevealed identity; in the **chapter header and beat comments**, always
     link every outline beat, entity, setup/payoff (`Sets up [...]`,
     `Pays off [...]`), kb/canon page, world/vocab rule, style note, prior
     chapter, and non-secret plan it draws on, using relative paths from the
     chapter's final folder.
   - **Guards, TKs, and cut test:** call out fragile wording so later revisers
     do not smooth it away, and place TKs or cut prose where needed. Never write
     a comment that merely retells the lines or defends a theme ("this shows his
     grief"). If you cannot state a concrete job for a beat you wrote, cut or
     merge it instead of inventing one; in existing prose outside your brief,
     report it instead of cutting.
4. **Under a POV-limited brief (header and beat comments alike):** link only to
   targets the brief lists or project files it passed (never throwaway work-dir
   excerpts), name anything else in plain text, and don't open links already in
   the chapter. Keep secret and future-twist links in the chapter's `.context/`
   note, never in inline comments, so later POV-limited writers never see them
   (`/creative-writing-skills:story-memory` `resources/chapter-notes.md`).

```markdown
# The Hallway Test
<!--
Plan: [01-outline](.context/01-outline.md) · Notes: [hallway research](.context/01-research.md)
POV: [Oak](../kb/characters/oak.md) · Setting: [Indigo Hall](../kb/world/indigo-hall.md) · Style: [court voice](../kb/styles/court.md)
Chapter job: show Oak testing Lance's stamina without revealing he already knows about the resignation.
-->

<!--
[The hallway test](.context/01-outline.md#the-hallway-test): Oak probes [Lance](../kb/characters/lance.md) without tipping his hand; reader wonders if Lance notices.
Small talk hides the check on how Lance is carrying the office; Lance's flat reply confirms the strain. Sets up [the resignation](.context/01-outline.md#resignation).
Guard: keep "grinning" plain — a sharper cue gives away that Oak already knows.
-->
"Being Champion isn't easy, is it?" [Oak](../kb/characters/oak.md) asked, grinning.

[Lance](../kb/characters/lance.md) did not look up from the ledger. "It keeps the hall warm."

"Funny. I thought the ink did that."
```

**Deep-audit pass (phrase-by-phrase):** when the brief asks for word-by-word or
phrase-by-phrase justification (such as a high-stakes opening or a strict
tightening audit), list each phrase inside the paragraph's comment as
`<phrase> → <job>` (use `→`, never `-->`), linking every beat, setup/payoff, and
kb target it serves, and cut any word or clause with no job in prose you own.
Reserve this depth for explicit audits and polish passes — never first drafts.

Inline comments stay in the chapter after acceptance: in a revision, update
comments on lines you change, delete comments of lines you cut, and keep the
rest so later revisers see what a line protects before smoothing it away.
`/creative-writing-skills:story-memory` (`resources/chapter-notes.md`) covers where links live (prose
vs. comments vs. `.context/`), margin threads, and clean copies.

## Fresh Draft

Decide what the scene is for before writing: what it gives the reader (its
pacing style, `resources/pacing.md`), what the POV character wants, and what
stays unsaid. A tense scene also needs its pressure: what changes, and what the
reader should wonder. In a quiet one, don't bring in a threat or a secret the
brief didn't ask for.

Let the scene run as long as it needs. If the brief gives no length, don't pick
one. If the author asked for a length and the beats can't play in real time
within it, say so in your report instead of compressing scenes that matter
into summary.

Write the full beat before judging line polish: discovery and surface polish
pull against each other, and scoring an early stretch on finish chokes genuine
turns. Reread the previous beat to carry its voice into the next.

`resources/pov-and-prose.md` covers POV, rhythm, exposition, description, and
emotional volume; `resources/scene-and-openings.md` covers openings and
transitions; `resources/dialogue.md`, `resources/comedy-and-tone.md`, and
`resources/action-and-blocking.md` are for scenes that lean on those skills.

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
- **Keep established facts fixed unless the brief approves the change.** A line
  edit that changes canon, causality, or an earlier draft's facts slips past
  everyone, because nobody rereads a polish for plot. Flag any fix that needs a
  new story fact or earlier change in your report, naming what else would need
  to change to make it fit.

## Cold Redraft

For problems of structure, space, or cadence that run through a whole scene, or
an area that keeps getting patched and now shows stiff seams. A fresh-context
writer working from the scene's mission breaks out of the old draft's
assumptions more cleanly than another local edit.

Read before redrafting:
- The scene mission, confirmed constraints, and what the prior draft failed to
  land
- Style, character state, and the canon the POV character or narrator can know
- The specific images, lines, or beats worth saving, without the full old
  draft: its phrasing pulls the rewrite back into the same groove

Where the old draft is already in your context, redraft from the mission
without quoting or patching its lines. A fresh session is cleaner.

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
scene's intended effect. For word-by-word justification, run the deep-audit pass
above. `/creative-writing-skills:ai-checker` can flag synthetic cadence to reread where there is a local
shell.
