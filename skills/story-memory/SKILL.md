---
name: story-memory
description: >
  Load before recording story choices or accepted prose into story notes/KB,
  retrieving story state across chapters, or briefing a writer, reviewer, or
  sim: fact extraction, context scoping, reference writing, KB layout, and issue
  tracking.
model-invocable: false
user-invocable: false
skills:
  available: [kb-capture, knowledge-layers, qi-layer, llm-writing, md-validation, worldbuilding, creative-research, draft-separately, iceberg-theory]
subagents: [explorer, session-miner, cold-reader]
metadata:
  type: reference
---

# Story Memory

The project's files are its memory: they're what the next session, a spawned
writer, and the author coming back in a month will read. Update story notes and
the KB, never prose chapters. These fiction rules win over the general KB rules
in `/knowledge-layers` and `/kb-capture` where the two differ.

## Where Things Go

- **Use the project's places and names.** Check `AGENTS.md` and list the project
  before writing to find where it keeps story notes (`kb/`, `bible/`, `codex/`,
  `lore/`, `world/`, outlines) and what the author calls them.
  `resources/kb-layout.md` is a starting layout when none exists; record where
  folders live in `AGENTS.md` when unrecorded or moved.
- **Keep root `AGENTS.md` short, current, and spoiler-free.** Record lasting
  project-wide direction and conventions the author sets (audience, feel,
  POV/spelling rules, content or write boundaries, links to active style or
  vocab files), rewriting or deleting lines when they change their mind. Keep
  story canon, character/world facts, and plot twists in the story notes, not
  root `AGENTS.md`, because most agents load it automatically, including ones
  that draft or critique.
- **Canon holds only what the author accepted.** Don't update settled `kb/`
  canon from an unaccepted chapter — wait until acceptance (for speculative bulk
  lore or plans, load `/draft-separately`).
- **Ideas still in play** (proposals, trials, brainstorm options) go in the
  project's planning notes, marked as proposals. The work directory keeps the
  state note and reviews.
- **External research and inspiration** (real-world history, primary sources,
  legends, domain mechanics, comparable works) live durably in the project's
  research folder (`research/` inside the story-notes folder, `kb/research/` in
  the default layout, or a root `research/` folder), marked as reference
  material — never canon until adopted (`/creative-research`).
- **Character state** comes from accepted chapters and the author's decisions.
  Earlier events are content, not stale history: grow a
  character's page chapter by chapter and keep earlier states when facts change
  over story time.
- **Reader and character memory** sits in `.context/` beside the chapters as
  `*-memory.md` files (never in `kb/`, and inside the chapter's draft if it has
  one) that only `reader-sim` and `character-sim` write. It records beliefs, not
  canon (`resources/kb-layout.md`).

## Record It as It Happens

- **Write it down instead of leaving it in chat.** Choices, liked ideas,
  research findings, voice notes, and open questions go into the project's files
  so the author never has to repeat them.
- **Write down where the author is now and the context behind it, not what they
  said.** Use plain words, say how sure they are ("a maybe", "trying it",
  "decided"), and give their reason if they gave one. When they change their
  mind, rewrite or delete the line. A reaction to one scene isn't a rule for the
  story. What they've decided goes on the page for its character, place, or arc;
  maybes and trials go in the planning note that page links to. Leave out chat
  quotes and session IDs, and link to their message where that link will still
  open later.
- **Keep the conversation out of the page.** Call them "the author", never by
  name. Check what you wrote against `/llm-writing` § Conversational Bleed. Once the author has moved on from a
  reference page you added or rewrote, have a `cold-reader` read it
  (`/llm-writing` `resources/cold-read.md`); a small edit doesn't need one.
- **Nothing on record is set in stone, and drafts never break it silently.** What
  the author has decided holds until they change it. Whenever new prose or a
  better idea makes a decision, beat, or accepted chapter stop fitting, keep the
  record and propose changing it: what it says, why it was made, what argues
  against it now, and what else in the story would need to change to make it
  fit. The author's own edits win.

## Chapter Notes, Links, and Clean Reads

Inline comments, cross-linking, `.context/` working notes, clean reads, and
margin comments live in `/iceberg-theory`. Follow `/worldbuilding` § Names and
Working Placeholders for unchosen names.

## Keep It Linked and Findable

- **Prefer linking to copying.** Give each fact one home and link to it from
  dependent pages. Keep one topic per page grouped by kind, with `AGENTS.md` for
  agent routing and `README.md` for the author's index (`resources/kb-layout.md`).
- **Work from summaries first on later parts.** When working on a later chapter
  or arc, read the catch-up summaries (routed from the folder's `AGENTS.md`) and
  relevant `kb/` pages first instead of loading whole older chapters into
  context. Pull exact prose only when wording matters — by reading a `#heading`
  section directly or following a quote anchor (`#:~:text=...`, searching for
  the quoted phrase and reading only the surrounding lines/paragraphs where the
  tool doesn't jump directly) — reserving full-chapter reads for the immediately
  preceding chapter or a scene whose cadence or exact text you directly need.
- **Follow the links before a fact changes, and after.** Read affected pages
  before recording a change or briefing a writer. After recording it, search the
  kb, lore, outlines, and planning notes under all known names, update or flag
  stale pages, and run `/md-validation`.
- **Delegate multi-file reads and searches:** when gathering facts across
  multiple chapters, arcs, KB folders, or aliases, spawn `explorer` (it costs
  less than main-chat context) instead of loading them into main-chat history;
  use `session-miner` for decisions buried in earlier conversations.

## Context Scoping

Leave secrets and facts the POV character (or the narrator, in omniscient or
retrospective stories) shouldn't know yet out of writer briefs. Keep outlines
and author intent out of blind `reader-sim` briefs, and keep prior review
scores, verdicts, and notes on the same artifact out of both `reader-sim` and
fresh `critic` briefs. Open `resources/story-context.md` before briefing a story
agent.

## Resources

Additional resources, loaded only when needed:

- `resources/fact-extraction.md`: extract durable facts from accepted chapters
  (character state, timeline, reveals, terminology).
- `resources/story-reference-writing.md`: wiki pages, vocab, decisions,
  summaries, and issue logs.
- `resources/writing-issues.md`: persistent writing issue tracking across
  chapters.
