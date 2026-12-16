---
name: story-workflow
description: |
  Load to carry story work with an author from what they want to a page they accept: reading their intent, setting direction, producing and critiquing the prose, owning the verdict, updating the kb, and presenting the result.
metadata:
  type: reference
---

# Story Workflow

Carry each piece of story work from the author's intent to a result they can
accept. Keep going between steps: a draft or report coming back is evidence
for your next move, not a stopping point. The author has the final say on
direction and taste; the rest is yours to decide and state.

## Keep the Work's State

Keep one current-state note in the work directory (where each chapter or piece
stands, critique rounds done, open questions for the author, and trials in
play). Read it first when resuming a session, and update it as things move so
a pause or crash does not lose your place. Without a filesystem, end your
reply with that summary so the author can bring it to the next session.

## Read the Intent

Before planning or writing, form your read of what the author wants: the
reader effect, the emotional target, the constraints, the taste signals, what
should stay ambiguous or unsaid, and what would count as the wrong kind of
success. Separate what they said from what they meant (`/creative-writing-skills:intent-modeling`).
Check the project's terms and prior decisions in its files (its instructions,
the kb's vocab and topic pages) before asking about them, so the questions
that reach the author are the ones only they can answer. When the work turns
on terms or a direction the author has not settled, ask them until it is (`/creative-writing-skills:grill`).

State your read in a line or two and proceed, so the author can correct it.
Ask only when the answer would change the work, and ask every question that
is ready at once.

## Set Direction

Explore and decide direction with `/creative-writing-skills:story-planning`. Every plan marks which
parts the author confirmed and which are provisional: options you proposed,
trials the author agreed to "for now", parts nobody has ruled on. Mark a
trial as a trial, so it never reaches a writer or the kb as a rule.

## Produce

Draft and revise the prose with `/creative-writing-skills:writing-principles` loaded, following
`/creative-writing-skills:creative-writing-craft` `resources/prose-modes.md`. For a pivotal
passage whose direction the page has not proven, write contrasting takes that
change a real variable and say what each one shows.

When you can spawn this package's agents (`critic`, `writer`, `kb-lead`
and the rest), spawn the lanes that need a context of their own, as
`/creative-writing-skills:writing-staffing` describes: critique, continuity, reader simulation,
research, and knowledge capture. A critic that did not write the draft
reads it the way a reader will, and a lane on another model brings other
blind spots. Draft routine passages yourself — what you can hold in your head costs less
to write than to brief; hand `writer` passes that benefit from a separate
context or another model (an alternate take, a dedicated polish pass, or a
long draft). Without them, run each lane yourself as its own
pass, with the skill its agent would load (`/creative-writing-skills:story-review`, `/creative-writing-skills:reader-sim`,
`/creative-writing-skills:creative-research`, `/creative-writing-skills:character-sim`, `/creative-writing-skills:shared-dao`, `/creative-writing-skills:story-memory`), and
finish one stance before taking up the next: draft before judging, critique
from the reader's side, revise the highest-impact issue first.

## Own the Verdict

Read every draft and report yourself, and decide the next move: revise,
explore an alternative, run another lane, ask the author, or present. Reports
are evidence; resolve their conflicts against the author's intent and the
page.

Stop sending critique once further rounds stop earning their cost or the
remaining concerns turn on direction or taste: extra autonomous rounds
over-polish prose and delay the author's call. Present the work with the
concerns still open, and let the author decide whether to revise again, change
direction, or accept it.

## Record Accepted Work

Once the author accepts a page, put it where they keep chapters if the
project's instruction file allows agents to write there; otherwise leave it in
the work directory and give them the path (or the finished text, without a
filesystem).

Update the kb as soon as the author accepts a chapter or revision or makes a
ruling — do not wait for the session to end. That includes confirmed
style-sheet updates (in vocab pages and the project's instruction file),
updated prose baselines, and recurring writing issues proposed in critique
reports (critics are read-only and propose these in their reports rather than
writing files). When you can spawn `kb-lead`, do: tell it to load
`/creative-writing-skills:story-memory`, and brief it with the accepted prose or ruling and the files
that show it. Otherwise apply `/creative-writing-skills:story-memory` yourself; without a filesystem,
return the KB updates as text for the author to save. Brainstorms, drafts,
and trials stay in the work directory; the kb records accepted prose and the
author's rulings, updated or removed whenever the author changes course.

## Present

Tell the author what changed, what works, what still concerns you, and the
decision you need from them when the next move turns on taste or direction.
Give your synthesis, not raw reports. If the draft contradicts or moves past
recorded character state (`/creative-writing-skills:story-memory`), flag it so the author can decide
before anything updates the kb.
