---
name: worldbuilding
description: >
  Load when inventing, naming, recording, briefing a scene from, or checking
  anything in a story's world: character and place names, book and chapter
  titles, magic or tech rules, cultures, classes, religions, factions,
  geography, history, and what each kind of person would know or believe.
model-invocable: false
metadata:
  type: reference
---

# Worldbuilding

Build only what makes the world feel inhabited on the page and keeps drafts
from drifting into modern attitudes or stock tradition. Yield to the author's
instructions, `AGENTS.md`, and settled KB pages; never invent lore the author
left skeletal.

## Three States of World Facts

Keep every world fact in one of three states and never let a draft or planning
pass silently promote one:

- **Established:** on the page, or decided by the author and free for readers to
  know. Lives in the project's KB (`kb/world/`, `kb/vocab.md`, etc.).
- **Decided but withheld:** settled backstage, not yet revealed to readers.
  Keep it on a page marked as a spoiler, apart from the world pages you pass
  to writers, and out of `AGENTS.md`. Record three parts: *the truth*, *who
  knows it*, and *what outsiders can observe*. When briefing a POV-limited
  writer, pass only the observable trace and hold back the hidden cause
  (deleting the whole event loses planted clues; passing the secret risks
  leakage into imagery or dialogue).
- **Deliberately open:** blanks nobody has decided yet. Record competing ideas
  in planning notes, marked separately from what the author decided, so the author can
  overrule or leave them open. The one exception for working defaults in a
  world page is `common-knowledge.md`, where proposed rows are marked as
  defaults and undecided cells with no scene need stay blank.

## Set Two Contracts First

Before extrapolating rules or flagging anachronisms, confirm two contracts from
the author, `AGENTS.md`, or accepted pages (ask once when unclear, and record
the answer in the project's `AGENTS.md` or style file):

1. **Explication contract:** is this world **rigorous** (magic, tech, economy,
   and logistics follow explicit rules), **soft/mythic** (wonder and limits
   without full mechanics), or **surreal/conjured** (rationalizing it breaks
   the spell)? Don't force system mechanics onto a dreamlike world, and don't
   leave a rigorous world's rules ungrounded.
2. **Values and readability contract:** are character attitudes **period or
   world-true**, **modern-voiced**, or **mixed** (and where does the modern
   sensibility live: narrator, one character, or the whole society)? Pair this
   with a readability valve: keep accuracy that changes choices, stakes, or
   knowledge, and skip pedantic detail that breaks immersion unless the author
   chose it.

## State Beliefs and Constraints, Never by Label Alone

Given only a label or an aesthetic, drafts drift toward modern attitudes or
stock tradition (or overcorrect into noble-poor caricature). Write what people
believe and what they do about it instead of bare class or cultural labels:

- **What is ordinary here:** facts nobody in the world finds strange (daily
  scarcity, physical norms, spirits or gods treated as plainly real, rank
  rituals).
- **What drives choices:** obligations (debt, kinship, patronage, face, vows),
  what people won't say directly, and legitimate non-altruistic motives
  (ambition, status, revenge, pleasure, self-preservation).
- **Internal disagreement:** where the story spends time inside a group, let
  its members want different things.

## Name What Each Part Is Borrowed From

On each kingdom, people, faith, or institution's page, name the real cultures,
periods, myths, or stories its parts come from, and what you changed. Borrowed
customs bring their reasons with them; ones made up to serve a line have none.
When a scene leans on a custom, let the reader work out why people keep it.

## Knowledge Boundaries and Social Tells

Open `resources/common-knowledge.md` when a story spans social tiers, regions,
or specialist knowledge (nobles vs. villagers, insiders vs. outsiders, rival
nations). It holds the **Who Knows What** matrix template (tier, region,
insider vs. outsider vocabulary, character links, scene consequences) plus
pre-industrial material and relational-speech sanity checks.

Audit drafted dialogue and narration against each speaker's limits afterward,
especially when drafting from full context.

## Consequence Test and Offstage Factions

Skip giant category checklists, and guard against the opposite trap of leaving
so much blank that the world defaults to stock fantasy or crashes into an
unplanned mystery. Build just ahead of the scenes:

- **Consequence test:** for each departure from our world (a magic limit, a
  scarce resource, an institution), ask: *who gains, who pays, who works around
  it, and what does a specific person do differently because of it?* Stop when
  the answer stops touching anyone the story meets.
- **Offstage faction moves:** keep a small working list for a few active
  factions or forces: *goal*, *next move if unopposed* (marked as a working
  default, not canon until it hits the page or the author confirms it), and
  *the sign or rumor an ordinary person would notice*. Feed offstage changes
  into scenes as filtered rumor or consequence rather than omniscient updates.

## Names and Working Placeholders

There are many good ways to choose a name (its sound, the joke, a family
pattern, who gave it), so pick by what the name has to do. Open
`resources/names-and-titles.md` before proposing names for characters, places,
or groups, or titles for a book, series, or chapter.

Never silently harden an invented name into permanent canon when the author
hasn't chosen one:

- **Planning and outlines:** use role placeholders (`[the ferryman]`,
  `[Southern Sect]`) so nobody mistakes them for settled names.
- **Prose drafting:** brackets break dialogue and rhythm, so pick a grounded,
  distinct **working name** and note it in the chapter's `.context/` note or
  work-directory ledger while the draft is unaccepted (leaving it unlinked
  unless a non-spoiler role page already exists). Once the entity is settled or
  the chapter is accepted with the name still open, flag it in the project's
  `vocab.md` or entity list, create a stub page named for the role readers
  already see (never a spoiler filename like `the-traitor.md`) holding only its
  visible role and `"working name, not chosen by the author"`, and link its
  first mention in the accepted chapters.
- **Renaming later:** the links find every chapter and note that uses the
  entity; when the author picks the real name, replace every mention in those
  files (including unlinked, possessive, and shortened forms), update the
  entity list and stub, and search the project for the old working name.

## When Reviewing a Draft

- Does a speaker know a fact or use a word they had no way to get? Judge what
  they know, not how well they speak.
- Across the story so far, does a group the reader spends time with speak with
  one mind? One scene doesn't need a dissenter.
- In a rigorous world, do the stated departures change what characters risk,
  pay, or do?
- Did the draft silently answer a deliberately open blank, or leak a withheld
  truth into dialogue or imagery?
