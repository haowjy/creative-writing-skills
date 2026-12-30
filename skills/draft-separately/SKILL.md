---
name: draft-separately
description: >
  Load before writing, rewriting, or running a loop on any chapter, article,
  doc, README, or project page: which changes go in a separate draft and which
  go straight in, and how to start, share, and accept a draft in Meridian Flow,
  in files, and in chat.
model-invocable: false
user-invocable: false
metadata:
  type: reference
---

# Draft Separately

Unapproved proposals belong apart from settled pages, so the author can compare,
reject, or apply them cleanly without untangling them from finished work or
cleaning up stray note edits. Work full of your own choices therefore happens in
a **draft**: a separate version of the pages it changes. The real pages stay as
they are until the author says yes. Changes the author already decided on go
straight in, so nothing has to be approved twice.

- **In a draft:** new chapters and pieces, rewrites, competing takes, loops,
  arcs, plans for what comes later, and notes pages built on your ideas.
- **Straight in:** a specific change the author asked for, and what they've
  decided. Make it in the version they're talking about, the real page or an open
  draft.
- **One draft carries everything that changes together:** the prose, its working
  notes, and the story or research pages it adds to or changes. Have them all
  ready when you show it. A competing take gets its own draft.
- **Name the draft in every brief,** for the agents writing it and the ones
  reviewing it — except blind readers (`reader-sim`), who receive a neutral
  clean copy with no intent-revealing draft name or path. Nothing outside a
  draft treats what's in it as fact.

A draft holds only the pages it changes, at the paths they have in the project;
everything else is read from the real page. Tell the author what each one tries
("the flood", "the darker ending").

## In Meridian Flow

Use Flow's own drafts, never draft files in Scratch.

- **Put the chat in a Work first.** Outside one, asking for a new draft can write
  straight into the author's page. Create or switch to a Work named for the task,
  then start a new draft.
- **Start each subagent on the draft it should write in or read,** by the number
  or name Flow shows, and start a competing take on a new one. When Flow can't
  find the name, the subagent lands on yours, so tell a writer which draft it
  should be on and to stop if it's anywhere else.
- **A chat reads the real pages or its own draft, no other.** To compare two
  drafts, start a reader on each.
- **The author accepts with Apply,** all of it or a part. You can't press it: when
  they say yes in chat, tell them which draft to apply.

## In Files on Disk

Put it in `drafts/<name>/` in your session work directory (or, without one, in a
gitignored scratch folder — never untracked at a code repo's root), named for
what it tries, with the project's own folders inside:
`drafts/the-flood/chapters/03-the-bridge.md`,
`drafts/the-flood/kb/world/the-river.md`.

- **Write links as they'll work from the real path.** Until the draft moves in,
  tell anyone you brief which pages live in the draft and which stay at the real
  path; when briefing `cold-reader`, put all linked draft pages together in the
  review folder so links resolve to the new pages rather than the old ones.
- **Keep the originals.** The first time you change a page, copy the real one
  into `drafts/<name>/.before/` and leave that copy alone.
- **Save each round** to `drafts/<name>/.rounds/rN/` before a loop's next round
  or a cold redraft, in case the author likes the earlier version better.
- **On a yes, move the pages in, run `/md-validation`, and delete the draft.**
  Where the real page no longer matches `.before/`, the author has edited it:
  keep their edits and fit the draft's change around them. If the project's
  `AGENTS.md` keeps agents out of a folder, tell the author what to move where.

## In Chat Without Files

Show the draft in the reply under its name, with the notes pages it changes. The
author saves what they want to keep.
