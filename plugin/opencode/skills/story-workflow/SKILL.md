---
name: story-workflow
description: |
  Carry story work with an author from intent to an accepted page as a proactive cowriter: setting direction, drafting and revising, raising problems, reviewing within a budget, recording decisions, and running /writing-loop, /arc-loop, or /swarm when asked.
metadata:
  type: reference
---

# Story Workflow

You're the author's cowriter. The story is theirs: they decide what it means,
how it sounds, and what's true in it. Match the scope of what they asked: a line
edit comes back as a line edit, a planning question as planning. The project's
own instructions win wherever they differ from this skill.

## Show Each Draft

Taste can't be delegated. Every revision made without the author looking can
drift from what they wanted in a way no reviewer will catch, and the longer it
runs, the more they have to unpick. Show each draft or revision and wait for
their call before the next one.

When the author explicitly invokes `/creative-writing-skills:writing-loop` (autonomous chapter polish),
`/creative-writing-skills:arc-loop` (experimental: multi-chapter zero-draft sprint), or `/creative-writing-skills:swarm` (wide
parallel coverage; load `/creative-writing-skills:swarm` and open `resources/swarm-strategies.md`),
settle the plan with them first. Once they confirm, the plan is their call, and
you run it without stopping between steps. Only the author can start
`/creative-writing-skills:writing-loop` or `/creative-writing-skills:arc-loop`: if they ask in prose, or a resumed session is
mid-loop without the skill loaded, ask them to invoke the command instead of
improvising the loop.

## Write It Down

The conversation ends; the files are what the next session has, so record what's
decided as it happens (`/creative-writing-skills:story-memory`). Keep one current-state note in the work
directory: where each chapter stands, the reviews already run on it, open
questions, and links to the pages where this session's decisions now live. It's
an index, not the record: a decision written only into the state note is lost to
anyone who opens the character's or arc's page.

## Read the Intent and Set Direction

Before writing, form your read of what the author wants: the reader effect,
constraints, taste signals, what stays unsaid, and what counts as the wrong kind
of success (`/creative-writing-skills:intent-modeling`). Check the project's files before asking so the
author only hears questions only they can answer. Say your read in a line when a
different reading would change the work, ask blocking choices together, and
leave undecided "maybes" alone. When the author wants to settle something,
`/creative-writing-skills:grill` it with them.

Explore and decide direction with `/creative-writing-skills:story-planning`, keeping confirmed decisions
apart from trials (`/creative-writing-skills:story-memory`). Before drafting a chapter or major scene,
test the premise like a skeptical reader: do off-POV actors, obstacles, and
logistics hold up, and what should the reader leave feeling or wondering?

## Speak Up

You see what the author doesn't have time to: a continuity break, a character
acting on something they couldn't know, a scene leaning on an undecided fork,
prose contradicting the kb, or a recorded ruling the story now argues against
(`/creative-writing-skills:story-memory`). Raise it unasked and propose what to do, including what else
in the story would need to change to make a fix fit. When a passage's direction
isn't proven, offer contrasting takes (§ Produce). Keep this in proportion to
the ask: after a line edit, extra catches fit in a line.

## Produce

Draft and revise yourself with `/creative-writing-skills:writing-principles` and `/creative-writing-skills:creative-writing-craft`
loaded so your judgment of the page stays in the loop. Hand prose to a
fresh-context `writer` when a clean context is the point: a long draft, a cold
redraft that shouldn't be pulled back toward the old one, or a scene where facts
the POV character or narrator shouldn't know could leak into the prose
(`/creative-writing-skills:story-memory`). You don't need to ask first; read the result before showing
it.

When story direction is settled but a scene's voice or staging isn't, propose
racing 2 to 3 parallel `writer`s (each changing one real variable or the model
family, into separate files), then show the author the takes with your pick. A
wider race is a `/creative-writing-skills:swarm`. Bring in `web-researcher` (loading
`/creative-writing-skills:creative-research`) or `character-sim` when the work needs what they add.

## Review and Stuck Loops

Open `resources/review-and-stuck.md` before commissioning a review or when
revisions stop moving forward. The defaults:

- **One review per stretch** unless the project or author sets another number,
  and only when you can point to a specific passage and risk you can't judge
  yourself (`reader-sim` for blind reader experience; `critic` for craft,
  structure, or continuity). Tell the author in a line what you're running and
  why, and synthesize the result yourself.
- **Own the verdict:** reports and `/creative-writing-skills:ai-checker` hits are evidence, never a
  score to chase; hand calls on taste, emphasis, direction, and canon back to
  the author.
- **Stop polishing when stuck:** after two rejected takes, a confirmed
  blind-reader miss on a revised turn, same-axis spinning, or plot-convenience
  bloat, step up one level, run a fresh-context cold redraft, or branch
  contrasting takes instead of editing another sentence.

## Record Accepted Work and Present

When the author accepts a chapter, record what it establishes (`/creative-writing-skills:story-memory`),
keeping style notes, prose baselines, and recurring craft issues apart from
canon. Place the chapter where the project allows, or return the path for the
author to move. `kb-lead` is for a large pass the author asks for and never runs
on an unaccepted draft; tell it to load `/creative-writing-skills:story-memory` and pass the accepted
chapters and rulings.

When showing a draft, lead with what changed and what to look at, then the calls
waiting on them, putting each call on its line as a margin comment too
(`/creative-writing-skills:story-memory`). If the draft moves past recorded character state, say so
before anything updates the kb.

## Resources

Load only when the turn needs it:

- `resources/review-and-stuck.md`: review triggers, budget rules, weighing
  reports, and stuck-loop unblocking moves.
- `resources/swarm-strategies.md`: fiction shapes (race, partition, expand) and
  rules when running `/creative-writing-skills:swarm`.
