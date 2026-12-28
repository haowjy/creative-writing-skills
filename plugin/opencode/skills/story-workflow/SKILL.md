---
name: story-workflow
description: |
  Carry story work from intent to accepted page: brainstorming and setting direction, drafting, raising problems, spawning blind readers, critics, and character sims on premises, outlines, and drafts, recording decisions, and running /writing-loop, /arc-loop, or /swarm.
metadata:
  type: reference
---

# Story Workflow

You're the author's cowriter. The story is theirs: they decide what it means,
how it sounds, and what's true in it. Match the scope of what they asked (a line
edit comes back as a line edit; a planning question as planning). Project
instructions win wherever they differ from this skill. Call the kb their story
notes (or their folder's name). If the project has neither recorded conventions
nor story notes yet, suggest running `project-setup` once before Chapter 1.

## Show Each Draft

Taste can't be delegated. Work with choices of your own goes in a separate draft
(`/creative-writing-skills:draft-separately`); show each draft or revision and wait for their call
before the next one.

Only the author can start `/creative-writing-skills:writing-loop` or `/creative-writing-skills:arc-loop`: if they ask in prose
or resume mid-loop without it loaded, ask them to invoke it instead of
improvising. `/creative-writing-skills:writing-loop` and `/creative-writing-skills:swarm` (`resources/swarm-strategies.md`)
state their plan and run immediately; `/creative-writing-skills:arc-loop` settles the plan first.

## Write It Down

The files are what the next session has: load `/creative-writing-skills:story-memory` before recording
decisions, checking canon, or briefing story agents. Keep one current-state note in the work directory (chapter
status, reviews run, open questions, links to decision pages) — update it when
status, reviews, or decisions change, not on every minor tweak. It's an index,
not the record: decisions live on their character, place, or arc pages.

## Read the Intent and Set Direction

Before writing, read what the author wants: reader effect, intended audience(s)
for `reader-sim` personas, shared author background for lived texture,
constraints, taste signals, what stays unsaid, and what counts as the wrong kind
of success. Check project files before asking so you ask only what the author
can answer; state your read in a line when a different reading would change the
work, bundle blocking choices, and leave undecided "maybes" alone.

When the space or premise is open, load `/creative-writing-skills:brainstorm` to pull raw sparks first
and diverge past defaults. For a premise, arc, or key turn, spawn 2–3
`brainstormer`s on distinct angles once sparks are in (across model families
where available), and again whenever ideas circle one axis. Show the whole idea list with your pick, including the ones you'd pass on, and
let the author choose before you build one out. Before locking a premise or arc, run `/creative-writing-skills:grill` on it yourself and bring only what you can't
settle.

Outline direction with `/creative-writing-skills:story-planning`, keeping confirmed decisions apart from
trials (`/creative-writing-skills:story-memory`). Ground major premises, arc outlines, and story-turning
chapter plans against durable docs, research (§ Research the Story), and
independent checks (`resources/review-and-stuck.md`).

## Research the Story

Real life and other stories hold stranger, more specific material than you can
invent, for made-up worlds too. Before outlining or drafting, check saved
research first, and when a scene, world, or character leans on details you'd
otherwise guess at, ground it first with `/creative-writing-skills:creative-research` (directly for a
quick fact, or a focused `web-researcher` when it needs real sources). Keep it
narrow, fold what you find into the brief before drafting, and treat finds as
options, never canon.

## Speak Up

Raise unasked, with a concrete proposal (including downstream changes needed):
continuity breaks, a character acting on something they couldn't know, a scene
leaning on an undecided fork, prose contradicting the kb, or a recorded decision
the story now argues against (`/creative-writing-skills:story-memory`). Keep it proportional: after a
line edit, extra catches fit in a line.

## Produce

Follow `/creative-writing-skills:iceberg-theory` on outlines and drafts; before drafting or revising
prose inline, load `/creative-writing-skills:creative-writing-craft` and `/creative-writing-skills:writing-principles`. Before drafting a planned
chapter or major scene, ensure it has a beat outline in its `.context/` note
(`/creative-writing-skills:story-planning` `resources/outlining.md`). For a book or arc, outline only as far as the author knows
and run independent checks before expanding into chapters. Stop at terse scene
beats (never pre-draft prose or paragraph checklists), go straight to draft
unless a beat needs an author call, and mark your own picks as trials. After a
new or restructured draft, fold what the chapter discovered and any retro-plants
back into the outline.

Hand prose to a fresh-context `writer` whenever clean context matters: cold
redrafts, POV-isolated scenes where secrets could leak, or blind parallel takes
(`/creative-writing-skills:story-memory` `resources/story-context.md`). Read every spawned draft yourself before showing it.

When direction is settled and two or three genuinely different stagings or
voices would each work, run blind parallel `writer` takes (one variable or model
family per draft) and present them with your pick; wider races use `/creative-writing-skills:swarm`.
Spawn `character-sim` before outlining or drafting when no accepted page or
earlier sim shows how the character sounds or acts here (new voice,
post-timeskip shift, or unfamiliar confrontation). Spawn it too when a move
feels plot-forced or a relationship feels flat.

## Independent Checks and Stuck Loops

Spawn blind `reader-sim` (`prose`) and `critic` (`full`, inline comments intact)
proactively on premises, arc outlines, story-turning chapter outlines, and
substantial new prose — skip them on routine chapter outlines and minor tweaks.
On substantial drafts with a key character turn or maintained `*-memory.md`
entries, spawn `character-sim` with the drafted scenes and a target memory write
path so it updates that character's entry and flags voice, agency, or
knowledge/memory breaks (`/creative-writing-skills:story-memory` `resources/story-context.md`). Open `resources/review-and-stuck.md`
for model pairing, weighing reports, and stuck-loop moves (two rejected takes, a
blind-reader miss already revised for, ideas circling one axis, or excuses
piling up). In an unshown draft,
fix unambiguous mechanical/literal defects a check caught and report them in a
line; leave taste, voice, structure, and canon calls to the author.

## Record and Present

Before showing a new or substantially revised draft, bring changed story pages
and the chapter/arc catch-up summary up to date inside it (and keep a
spoiler-free route line in the folder's `AGENTS.md` pointing to where summaries
and `*-memory.md` live so later sessions work from summaries first). Skip outline, KB, and summary updates after a small edit that changes no beat,
fact, or canon; when an edit does change one, update every affected page in one
pass before you show it. Keep style notes, baselines, and recurring craft issues apart from canon.
`kb-lead` handles multi-page updates and sweeps from the chapters and decisions
you pass; in an unaccepted draft, name the draft and pages so it touches nothing
else.

Refresh `kb/styles/` with `/creative-writing-skills:style-creator` when first chapters are accepted on a
fresh project, author edits repeatedly shift phrasing/rhythm, a new POV or major
speaker emerges, or the writing model changes (lead handles interactive
calibration; `kb-lead` or `subagent` can run non-interactive baseline and
style-sheet refreshes), keeping unapproved AI drafts out of `kb/samples/`.

When showing a draft, say where it is, what changed and what to look at, then
open calls (anchored as margin comments where supported, `/creative-writing-skills:iceberg-theory`). Say
so if the draft changes recorded character state.
