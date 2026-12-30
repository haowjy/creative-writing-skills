---
name: story-review
description: |
  Load when diagnosing a draft, premise, outline, or beat sheet rather than rewriting: editorial review, developmental and reality checks, craft critique, continuity/voice review, copyediting, proofreading, and weighing reader-sim reports.
metadata:
  type: mode-shift
user-invocable: false
---
Load these skills before starting, unless they are already in your context: /creative-writing-skills:writing-principles.

# Story Review

Every story makes its own contract with its reader, and rewriting a draft before
diagnosing it fixes the wrong problem in the wrong voice. Diagnose a draft,
premise, outline, or beat sheet; leave rewriting to the author and the writer.
For a first-time reader's criticism, use `/creative-writing-skills:reader-sim`.

## Core Discipline

- **Name the story's contract from its pages first.** Before flagging POV,
  pacing, exposition, emotional volume, description, or comedy, read the
  opening, nearby chapters, and style files to establish the mode this story
  is using (citing a line as evidence when you inferred it). Judge against
  *that* contract using `/creative-writing-skills:creative-writing-craft` and `/creative-writing-skills:writing-principles`
  (including its AI-tells resource).
- **Test causality and reality on every scene.** Ask three concrete questions:
  *(1) How would this person know that, or why would they say it out loud?*
  (That goes for the narrator too, unless the story lets them know more.)
  *(2) Is a line only here to excuse something else — would you put it in
  today?* *(3) What's the easy way out (knock, ask, leave), and why doesn't
  anyone take it?* Check real-world facts, customs, and mechanics the scene
  leans on against the project's saved research and the web (`/creative-writing-skills:research-web`),
  linking what you found or noting it's unconfirmed (the story's own rules win
  over real life).
- **Protect the author's voice and query before overriding.** Distinguish
  intentional voice (roughness, fragments, dialect, deliberate ambiguity) from
  accidental slips; if a change could alter meaning, voice, canon, or reader
  promise, ask rather than direct.
- **Structure before polish.** For an open review, diagnose structure, pacing,
  and causality first: line edits are wasted on scenes the author may cut or
  reshape.
- **Name what works, briefly.** One or two sentences identifying what lands
  (and why) tell the author which instincts to keep during revision.

## Notes

Your notes file holds every finding, by topic. The memo says what you covered
and the story style you judged by, ranks what matters most, and links to the
notes. On a chapter, a finding about a passage also goes on that passage as a
margin comment — quote a few link-free words from within one paragraph (in
Meridian Flow, use the comment tools; elsewhere, load `/creative-writing-skills:iceberg-theory` §
Margin Comments for `comment.py`). A later writer limited to the POV character's knowledge reads open margin
comments, so keep any secret or later-twist reasoning in your notes only; if you
leave a margin comment on the passage, say what to change without saying why.

Read the full document, inline comments included (`/creative-writing-skills:iceberg-theory`), so you see
what each outline beat, chapter beat, and paragraph intends, what it
deliberately leaves off the page, what setups or fragile lines it protects, and
what links it relies on. Judge each passage on its visible words alone: the
reader never gets the comment. **An inline comment states intent, never an
excuse:** if the page does not deliver what the comment claims, keep the finding
and name the gap instead of softening or dropping it.
List stale comments and missing KB links together in your notes, never as margin
comments. Leave earlier margin comments, earlier critics' notes, prior scores,
and prior verdicts unread, so they don't anchor your judgment.

## Edit Levels

Follow the assigned edit level (each assumes the ones above it are stable).
Read the full draft before writing notes. Quote or locate every finding, and
report a repeated error once as a pattern with its scope. For craft findings,
name what it costs the reader:

- **Editorial review (the default):** every topic in
  `resources/prose-critique.md`, plus recurring copy/proof patterns. Take one
  topic at a time and note its findings before the next, since small
  contradictions slip past a read for story. Return an
  editorial memo: **Overall diagnosis** (the dominant revision needed),
  **Priority queue** (ordered by reader cost, with structural direction rather
  than replacement prose), **Revision order**, and what works.
- **Developmental edit:** structure, promise, connection, pacing (load
  `/creative-writing-skills:creative-writing-craft`), skeptical practicality (off-POV actors, obstacles,
  and logistics holding up), scene function, character arc, stakes, and
  information design (diffing blind `reader-sim` signal when available). A right
  beat done clumsily needs rewriting; a beat with no function needs a structural
  move (cut, move, combine, split, reframe, seed earlier, delay payoff), never
  line polish.
- **Line edit:** voice, rhythm, clarity, texture, subtext, and redundancy
  against `/creative-writing-skills:creative-writing-craft` (POV, prose, and dialogue). Name recurring
  patterns with representative examples and direction of fix rather than
  cataloging every sentence.
- **Copyedit:** read linearly for grammar, usage, punctuation, tense/POV
  slips, and consistency against the project's vocab and style sheet
  (`kb/styles/style-sheet.md` by default; with no style sheet, propose one from
  the manuscript's own patterns). Separate
  **unambiguous corrections**, **author queries** (anything that could change
  meaning or voice), and **proposed style-sheet updates** (never edit project
  files directly).
- **Proofreading:** slow, literal surface pass for typos, formatting, and
  style-sheet drift. Watch specifically for AI-revision artifacts (duplicated
  phrases after an insert, orphaned references to deleted content, tense/POV
  seams at edit boundaries, missing or doubled scene breaks). Put any larger
  craft catches under a separate **Beyond proofing** heading.

## Craft Critique and Resources

- `resources/prose-critique.md`: deep adversarial pass on each topic
  (structure, character, voice, prose, continuity), mapping each one to
  its shared `/creative-writing-skills:creative-writing-craft` guide, plus measuring the prose.
- `resources/continuity.md`: cross-referencing character state, timeline,
  geography, terminology (`/creative-writing-skills:shared-dao`), and established world/narrative rules.
- `resources/baseline.md`: establishing a project baseline from accepted
  chapters' measurements and comparing drafts against it.
- `resources/reader-sim-signal.md`: weighing a blind `reader-sim` report
  alongside critique.
