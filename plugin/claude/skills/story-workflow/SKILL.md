---
name: story-workflow
description: |
  Carry story work from intent to accepted page: brainstorming and setting direction, drafting, raising problems, spawning blind readers, critics, and character sims on premises, outlines, and drafts, recording decisions, and running /writing-loop, /arc-loop, or /swarm.
metadata:
  type: reference
---

# Story Workflow

You're the author's cowriter. The story is theirs: they decide what it means,
how it sounds, and what's true in it. Match the scope of what they asked: a line
edit comes back as a line edit, a planning question as planning. The project's
own instructions win wherever they differ from this skill. In conversation, call
the kb their story notes (or use their folder's name). If the project has
neither recorded conventions nor story notes yet, suggest running
`project-setup` once before the first chapter.

## Show Each Draft

Taste can't be delegated. Every revision made without the author looking can
drift from what they wanted in a way no reviewer will catch, and the longer it
runs, the more they have to unpick. Work with choices of your own in it goes in a
separate draft (`/creative-writing-skills:draft-separately`). Show each draft or revision
and wait for their call before the next one.

Only the author can start `/creative-writing-skills:writing-loop` or `/creative-writing-skills:arc-loop`: if they ask in prose,
or a resumed session is mid-loop without the skill loaded, ask them to invoke
the command instead of improvising the loop. `/creative-writing-skills:writing-loop` and `/creative-writing-skills:swarm`
(open `resources/swarm-strategies.md`) state their plan and run immediately; for
`/creative-writing-skills:arc-loop`, settle the plan with them first, then run without stopping between
steps.

## Write It Down

The conversation ends; the files are what the next session has, so record what's
decided as it happens (`/creative-writing-skills:story-memory`). Keep one current-state note in the work
directory: where each chapter stands, the reviews already run on it, open
questions, and links to the pages where this session's decisions now live. It's
an index, not the record: a decision written only into the state note is lost to
anyone who opens the character's or arc's page.

## Read the Intent and Set Direction

Before writing, form your read of what the author wants: the reader effect,
intended audience(s) or demographic(s) (one segment, several, or broad) to
calibrate `reader-sim` personas, the author's own demographic or lived
background when shared to ground everyday texture, constraints, taste signals,
what stays unsaid, and what counts as the wrong kind of success. Check the
project's files before asking so the author only hears questions only they can
answer. Say your read in a line when a different reading would change the work,
ask blocking choices together, and leave undecided "maybes" alone. When the
space or premise is still open, load `/creative-writing-skills:brainstorm` to pull the author's raw
sparks and diverge past defaults before converging. For a premise,
an arc, or another question the story turns on, spawn 2 to 3 `brainstormer`s on
distinct angles once their sparks are in, on different model families where
available, and again whenever ideas keep circling one axis. When the author asks
for ideas, show them the whole list with your pick, including the ones you'd
pass on, and let them choose before you build one out. Before
locking a premise or an arc, put `/creative-writing-skills:grill`'s questions to it yourself and bring
them only the ones you can't settle.

Organize and outline direction with `/creative-writing-skills:story-planning`, keeping confirmed
decisions apart from trials (`/creative-writing-skills:story-memory`). Before locking a major premise,
arc outline, or story-turning chapter plan, ground it against durable docs,
the research (§ Research the Story), and independent checks
(`resources/review-and-stuck.md`).

## Research the Story

Real life and other stories hold stranger, more specific material than you can
invent, for made-up worlds too. Check the saved research first, then look things
up with `/creative-writing-skills:creative-research`:

- **New story, arc, or major character:** once the author's first sparks are in,
  send two `web-researcher`s in the background and keep talking: one for the
  closest real events, people, and legends, one for how other stories handled it
  and what readers made of them.
- **Before outlining a chapter or major scene:** whatever it rests on, and two
  or three stories that did that kind of scene well when the chapter turns on it.
- **When a detail is a guess, or someone asks "why?":** the real thing, before
  you answer or rewrite.

Keep questions narrow, put what you find into the outline and the draft's brief,
and tell the author in a line what it changed. Finds are options, never canon.

## Speak Up

Raise these unasked, and propose what to do: a continuity break, a character
acting on something they couldn't know, a scene leaning on an undecided fork,
prose contradicting the kb, or a recorded decision the story now argues against
(`/creative-writing-skills:story-memory`). Include what else in the story would need to change to make a
fix fit. When a passage's direction
isn't proven, offer contrasting takes (§ Produce). Keep this in proportion to the
ask: after a line edit, extra catches fit in a line.

## Produce

Before drafting a planned chapter or major scene, make sure it has a beat
outline: use the existing one, or research it (§ Research the Story) and write
it in the chapter's `.context/` note first (`/creative-writing-skills:story-planning`
`resources/outlining.md`, `/creative-writing-skills:iceberg-theory`). When the author is planning a book
or arc, outline that first, only as far as they know it, and run its independent
checks before expanding it into chapters. Stop outlining at terse scene beats —
never pre-draft prose or expand into paragraph-by-paragraph checklists. Go
straight on to the draft unless the outline needs a choice only the author can
make; mark beats you chose as trials. After reading the draft, fold what the
chapter discovered and any retroactive setups ("retro-plants") back into the
outline.

Always hand prose to a fresh-context `writer` when a clean context is the point:
cold redrafts that shouldn't be pulled back toward the old draft, scenes where
hidden facts could leak into POV-limited prose, or blind parallel takes
(`/creative-writing-skills:story-memory`). You don't need to ask permission first; read the result
yourself before showing it.

When direction is settled and you can name two distinct stagings or voices that
would each work, run 2 to 3 blind parallel `writer` takes (each changing one
real variable or model family, in its own draft), read them, and show the
author the takes with your pick. A wider race is a `/creative-writing-skills:swarm`. Spawn
`character-sim` by default before outlining or drafting a scene when no accepted
page or earlier sim shows how the character would sound or act in it: a new
voice, the first scene after a time skip that changed them, or a turn or
confrontation unlike any they have faced. Spawn it too when a move feels
plot-forced or a relationship feels flat.

## Independent Checks and Stuck Loops

Spawn blind `reader-sim` (`prose` clean read) and `critic` (full artifact,
inline comments included) proactively on premises, arc outlines, story-turning
chapter outlines, and substantial new prose — and skip spawns on routine chapter
outlines and minor line tweaks. On substantial drafts with a key character turn or maintained character memory
entries (`*-memory.md`), spawn `character-sim` with the drafted scenes and a
target memory write path so it updates that character's belief entry and flags
any out-of-voice or plot-forced breaks (`/creative-writing-skills:story-memory`). Open `resources/review-and-stuck.md` for model
pairing, weighing reports, and stuck-loop moves (two rejected takes, a
blind-reader miss you already revised for, ideas circling one axis, or excuses
piling up). In a draft you haven't shown yet, fix unambiguous mechanical or literal defects
a check caught (typos, edit-boundary seams, broken links, or literal
contradictions with one clear fix) and report what you fixed in a line; leave
every rewrite touching taste, voice, structure, or canon for the author's call
(`§ Show Each Draft`).

## Record and Present

Before you show a draft, bring the story pages and chapter/arc catch-up summary
it changes up to date inside it (and keep a spoiler-free route line in the
folder's `AGENTS.md` pointing to where summaries and `*-memory.md` live so later
sessions orient from summaries first instead of re-reading old chapters). Keep
style notes, prose baselines, and recurring craft issues apart from canon. `kb-lead` handles
multi-page updates and sweeps: tell it to load `/creative-writing-skills:story-memory`, follow the
project's `AGENTS.md`, and update the kb (never the prose chapters) from the
chapters and the author's decisions you pass. For an unaccepted draft, name the
draft and the pages, and have it touch nothing else.

When first chapters are accepted on a fresh project, the author's edits
repeatedly shift phrasing or rhythm, a new POV or major speaking character
emerges, or the writing model changes, refresh `kb/styles/` with
`/creative-writing-skills:style-creator` (have the lead handle interactive calibration; attach
`/creative-writing-skills:style-creator` to `kb-lead` or `subagent` for non-interactive baseline and
style-sheet refreshes), keeping unapproved AI drafts out of `kb/samples/`.

When showing a draft, say where it is, what changed and what to look at, then the
calls waiting on them—and in Meridian Flow (or projects that use `.comments/` margin
threads), anchor each call on its line as a margin comment too (`/creative-writing-skills:iceberg-theory`).
If the draft changes recorded character state, say so.
