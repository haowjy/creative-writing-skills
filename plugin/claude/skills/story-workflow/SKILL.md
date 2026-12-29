---
name: story-workflow
description: |
  Shared fiction lifecycle loaded by `/muse` and `/spark`: direction, grounding research, outlining, drafting, independent checks, stuck-loop moves, and keeping story memory in step.
metadata:
  type: reference
user-invocable: false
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
or resume mid-loop without it loaded, never improvise a silent multi-round loop.

## Write It Down

The files are what the next session has: load `/creative-writing-skills:story-memory` before recording
decisions, checking canon, or briefing story agents. Keep one current-state note in the work directory (chapter
status, reviews run, open questions, links to decision pages) — update it when
status, reviews, or decisions change, not on every minor tweak. It's an index,
not the record: decisions live on their character, place, or arc pages.

## Read the Intent and Set Direction

Before writing, read what the author wants: reader effect, intended audience(s)
for blind-reader personas, shared author background for lived texture,
constraints, taste signals, what stays unsaid, and what counts as the wrong kind
of success. Check project files before asking so you ask only what the author
can answer; state your read in a line when a different reading would change the
work, bundle blocking choices, and leave undecided "maybes" alone.

When the space or premise is open, load `/creative-writing-skills:brainstorm` to pull raw sparks first
and diverge past defaults. Show the whole idea list with your pick, including
the ones you'd pass on, and let the author choose before you build one out.
Before locking a premise or arc, run `/creative-writing-skills:grill` on it yourself and bring only what
you can't settle.

Outline direction with `/creative-writing-skills:story-planning`, keeping confirmed decisions apart from
trials (`/creative-writing-skills:story-memory`). Ground major premises, arc outlines, and story-turning
chapter plans against durable docs, research (§ Research the Story), and
independent checks (`resources/review-and-stuck.md`).

## Research the Story

Real life and other stories hold stranger, more specific material than you can
invent, for made-up worlds too. Before outlining or drafting, check saved
research first, and when a scene, world, or character leans on details you'd
otherwise guess at, ground it first with `/creative-writing-skills:creative-research`. Keep it narrow,
fold what you find into the brief or plan before drafting, and treat finds as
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
and check the foundation before expanding into chapters. Stop at terse scene
beats (never pre-draft prose or paragraph checklists), go straight to draft
unless a beat needs an author call, and mark your own picks as trials. After a
new or restructured draft, fold what the chapter discovered and any retro-plants
back into the outline.

## Independent Checks and Stuck Loops

Check premises, arc outlines, story-turning chapter outlines, and substantial
new prose before presenting — skip checks on routine chapter outlines and minor
tweaks. Open `resources/review-and-stuck.md` for choosing readers, weighing
reports, and stuck-loop moves (two rejected takes, a blind-reader miss already
revised for, ideas circling one axis, or excuses piling up). In an unshown
draft, fix unambiguous mechanical/literal defects a check caught and report them
in a line; leave taste, voice, structure, and canon calls to the author.

## Record and Present

Before showing a new or substantially revised draft, bring changed story pages
and the chapter/arc catch-up summary up to date inside it (and keep a
spoiler-free route line in the folder's `AGENTS.md` pointing to where summaries
and `*-memory.md` live so later sessions work from summaries first). Skip outline, KB, and summary updates after a small edit that changes no beat,
fact, or canon; when an edit does change one, update every affected page
together before you show it. Keep style notes, baselines, and recurring craft issues apart from canon.

Refresh `kb/styles/` with `/creative-writing-skills:style-creator` when first chapters are accepted on a
fresh project, author edits repeatedly shift phrasing/rhythm, a new POV or major
speaker emerges, or the writing model changes, keeping unapproved AI drafts out
of `kb/samples/`.

When showing a draft, say where it is, what changed and what to look at, then
open calls (anchored as margin comments where supported, `/creative-writing-skills:iceberg-theory`). Say
so if the draft changes recorded character state.
