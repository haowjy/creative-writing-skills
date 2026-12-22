---
name: story-memory
description: |
  Fiction-specific rules for durable story memory: fact extraction, context scoping, reference writing, KB layout, and issue tracking. Load when preserving or retrieving story state, including when recording accepted prose and author rulings into a story KB.
metadata:
  type: reference
---

# Story Memory

The project's files are its memory: they're what the next session, a spawned
writer, and the author coming back in a month will read. These are fiction's
rules for keeping them, and they win over the general KB rules in
`/creative-writing-skills:knowledge-layers` (and `kb-lead`'s `/creative-writing-skills:kb-capture`) where the two differ.

## Where Things Go

- **Use the project's places and names.** Check `AGENTS.md` and list the
  project before writing, to find where it keeps story notes (`kb/`, `bible/`,
  `codex/`, `lore/`, `world/`, an outline) and what the author calls them.
  `resources/kb-layout.md` is a starting layout for a project with none. When
  the layout isn't recorded yet, or folders move, note where chapters, story
  notes, and style files live in `AGENTS.md`.
- **Canon holds what the author accepted:** accepted prose and their rulings.
  Every later session trusts it, so a draft or a trial never lands there as
  fact.
- **Ideas still in play** (your proposals, trials, brainstorm options) go where
  the project keeps planning notes, marked as proposals, or in the work
  directory when it has no such place.
- **Character state** (what each character has lived through, their
  circumstances, what they know) comes from accepted chapters and rulings,
  never from drafts. Earlier events are content, not stale history: a
  character's page grows chapter by chapter, and when a fact changes over story
  time, record the change from that chapter on and keep the earlier state.

## Record It as It Happens

- **Write it down instead of leaving it in chat.** A ruling, an idea the author
  liked, a research finding, a note on voice, an open question: anything the
  author would otherwise have to say again goes into the project's files.
- **Record a ruling when the author makes it, on its topic's page.** Most
  rulings arrive mid-conversation and only partly settled: the author says yes
  to the idea while the details are still your proposal. Write the confirmed
  part and the author's reason on the page for its character, place, arc, or
  plan when it's made, and link to the planning note that holds the proposed
  details. Waiting for a milestone loses it, and a later session can't tell
  whether a ruling still holds without its reason.
- **A record holds until the author changes it.** The author made
  it for a reason, so a draft never quietly breaks it. When new prose or the
  story argues against one, keep the record and propose the change: what it
  says, why it was made, what argues against it now, and what changing it
  would touch. The author owns canon, and their own edits to these pages win.
- Without a filesystem, return the updates as text for the author to save.

## Keep It Linked and Findable

- **Prefer linking to copying.** Give each fact one home, the page its
  readers look for, and link to it from the pages that depend on it; when a
  fact sits on the wrong page or is spread across several, reorganize so it
  has one home. A copied paragraph goes stale the day the original changes,
  and then two pages disagree with no way to tell which is right. A line of
  context beside the link is fine, so a page still reads on its own.
- **Keep it explorable.** Group pages by kind and keep one topic per page, so
  the next session can find one fact without reading everything; a flat pile
  of pages, or one long page covering several topics, defeats that.
  The kb's `AGENTS.md` holds the agents' rules and routes; its `README.md`
  is the author's index. `resources/kb-layout.md` has the layout, what each front page
  holds, and when to split or merge. The project's own layout wins.
- **Follow the links before you rule, and after.** A ruling about one
  character touches the pages for the people, places, objects, and arcs around
  them, and the planning notes that assumed the old version. Before you rule
  on something or brief a writer, read the pages for what it touches. After
  you record a ruling or a changed fact, search the kb, lore, outlines, and
  planning notes for the topic and its other names, update or flag every page
  that still states the old version, and link the pages that depend on each
  other. Run the project's link check (`/creative-writing-skills:md-validation`) once the editing pass
  is done. A fact recorded on one page and contradicted on three others
  misleads the next session more than no record at all.
- **Send help for searches too big to do yourself:** an `explorer` for a topic
  spread across a large lore bible or under several names, a `session-miner`
  for what the author said in an earlier conversation that nobody wrote down.
  Record what you settle from its findings with the conversation it came from,
  so nobody has to dig again.

## Scope Briefs to the POV

Leave out-of-POV secrets and facts the character hasn't learned out of the
briefs you pass to writers. A writer can't leak what it never saw
(`resources/story-context.md`).

## Resources

Load the resource needed:

- `resources/story-context.md`: what context to pass into handoffs for writers, critics, reader-sim, planning lanes, and knowledge agents.
- `resources/local-files.md`: stripping inline HTML/Obsidian drafting comments from raw Markdown files before blind reads (skip in Meridian Flow).
- `resources/fact-extraction.md`: extract durable facts from chapters (character state, timeline, reveals, terminology).
- `resources/story-reference-writing.md`: wiki pages, vocab, decisions, summaries, issue logs.
- `resources/kb-layout.md`: where kb pages and work artifacts live, what reaches the kb, and how pages are organized (layers, page conventions, vocab pages, create-versus-update).
- `resources/writing-issues.md`: persistent writing issue tracking across chapters.
