---
name: creative-research
description: |
  Load when a story, character, or scene leans on details you'd otherwise guess at, or needs fresh real-world or comparable-story material: finds the real history, legends, trades, and behavior behind it, and how other stories handled it and readers took it.
metadata:
  type: mode-shift
---
Load these skills before starting, unless they are already in your context: /creative-writing-skills:research-web.

# Creative Research

Specific, lived detail makes a story feel real instead of borrowed from other
fiction, and real history, trades, and comparable works supply sharper
mechanisms and surprises than invention alone. Ground scenes and premises in
real-world sources and comparable stories. Follow the project's `AGENTS.md` and
existing research layout wherever they differ from these defaults.

Separate evidence from story calls so research informs the world without
replacing the author's choices: it surfaces real material, working mechanisms,
and contradictions, never canon until the author adopts it.

**When another agent spawned you:** its brief and your agent instructions set
the scope, output shape, and file path. Research directly, without spawning.
Write only your findings and their `sources/` at the path given (the work
directory if none), and return that path. Leave the shared research folder's
index, `AGENTS.md`, and canon to your caller.

## 1. Check What You Already Have

Before searching the web, check what already exists: the project's durable
research folder (`research/` inside the story-notes folder, a root `research/`
folder, or whatever `AGENTS.md` names), the story notes, and any linked or
attached research Spaces or libraries named in `AGENTS.md`.

- When you have subagents and a large KB or library to search, spawn `explorer`
  to pull relevant prior notes; use `session-miner` only when earlier research
  or references may live only in past transcripts.
- Update or extend existing topic notes instead of creating duplicates.

## 2. Scope Territories and Run

Split broad grounding or inspiration questions into concrete, non-overlapping
territories. Two complementary lenses usually pay off most:

1. **Real world, primary sources, and legends:** dated historical events and
   lived human cases; primary records (diaries, letters, court proceedings,
   official inquiries, period newspapers, field reports, period manuals, maps,
   archives, museum collections); operational practitioner accounts (medicine,
   law, sailing, farming, engineering, forensics, trade); academic studies; and
   legends, folklore, mythology, ballads, and oral histories (attribute living
   peoples' traditions to the specific group and keep them separate from tourist
   or pop retellings).
2. **Other stories, media, and reader reception:** concrete scenes, chapters,
   and structural turns in novels, short stories, manga, films, plays, poems,
   games, and web serials, plus reader reviews, forum discussions, and
   stay-or-quit patterns — both to steal working mechanisms and to spot where
   the current premise sits too close to an existing work.

For a story set now, or to judge which tropes readers are tired of, add a third
lens: **the current moment**, what people are into, joking about, and worried
about, per `/creative-writing-skills:research-web` `resources/trends.md`. Reuse a recent dated page if
the research folder has one.

**How to execute:**

- **Broad question, subagents available:** give each independent territory its
  own `web-researcher`, briefed per `/creative-writing-skills:story-memory` `resources/story-context.md`.
- **Narrow question, or no subagents:** research directly with your web tools,
  pulling whatever primary or concrete material you can get your hands on. Start
  from a specific year, place, work, or practitioner question ("how a
  14th-century English longbowman carried and maintained arrows on campaign",
  not "medieval weapons"). Use encyclopedias and Wikipedia (in the local
  language too) only as a map into primary sources, period novels (Open Library,
  Internet Archive, Project Gutenberg), archives, original reports, and concrete
  chapter/scene analyses. TV Tropes and fan wikis show convention, never
  historical evidence.

## 3. Synthesize for Story Decisions

Rank finds **best first** for what each does to the story's emotional or
structural engine. Cite every find with its `/creative-writing-skills:research-web` source label (or
full citation and verification status where `/creative-writing-skills:research-web` is not loaded):

- **For an inspiration find:** state the concrete fact, scene, or small detail
  (dates, people, mechanics, or verbatim lines), **What it does to a reader**
  (the emotional or structural mechanism), **Borrow** (transferable mechanism,
  trade-off, or texture), **Don't copy** (recognizable plot beats, props, or
  living-culture material too close to lift), and **Done to death** (the tired
  version of the trope to skip past) — leaving out any field that has no real
  answer.
- **For a factual find:** give the usable detail, its source and verification,
  and what it changes in the story.

Close with **Conflicts** (where sources disagree, both sides cited),
**Contradictions** (anything in reality or existing works that pushes back on
what the story currently assumes — broken mechanics, or an element echoing a
well-known work too closely), and **Gaps** (what you looked for and could not
verify or reach).

When acting as the author's partner, present the highest-leverage takeaways,
what changed your read of the premise, and the saved file paths — not a raw dump
of research notes.

## 4. Save Durably, Apart from Canon

When you lead the research, file synthesized reports by topic (not session date)
in the project's durable research folder: use the folder `AGENTS.md` or the
project already keeps (such as root `research/`), or default to `research/`
inside the folder that holds the story notes (`kb/research/<topic>.md` in the
default layout, `/creative-writing-skills:story-memory` `resources/kb-layout.md`). Where your
environment can write files, save fetched source snapshots or excerpts under
`sources/` beside the report and link them so claims stay checkable without
re-fetching.

Mark every research note clearly as **external grounding and inspiration — not
canon**. When you lead the research, update the story-notes folder's index
(`README.md`, and `AGENTS.md` routing if `research/` is newly created), and run
`/creative-writing-skills:md-validation` after adding or changing links. Without a filesystem, return
the structured report with full citations for the author to save.
