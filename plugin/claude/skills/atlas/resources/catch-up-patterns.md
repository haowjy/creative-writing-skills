# Catch-Up Page Patterns (Suggestions)

These are suggestions — one way to organize a catch-up page that works well.
None of these sections, tables, or conventions are required. Shape the page
around what the reader actually needs for this piece of work: adapt, reorder,
rename, or drop any of it.

## Patterns That Work Well

- **Short opening under the title.** Two or three sentences naming what the
  work is and what the reader's answers decide helps a cold reader orient
  before scrolling.
- **Decisions and tasks first.** Putting `.item` blocks near the top lets a
  returning reader answer right away without hunting through status. Stating
  the question as the heading, putting a recommendation (plus any deadline or
  default action) right under it, and folding longer background — options,
  tradeoffs, what the answer unblocks — into a `<details class="fold">` keeps
  cards scannable. Labelling the fold with what it holds ("2 options and their
  costs", not "More" or "Details"), matching `data-options` to the options
  named in the background, and linking to a full design doc or PR rather than
  pasting it in all cut reading time. For a task only the reader can do,
  placing the exact setting or command beside the action item (rather than in a
  status table) lets them act on the spot. Holding back questions that depend
  on an earlier unanswered one keeps the list shorter and avoids asking about
  branches that won't happen.
- **Picture before prose for status.** A system or workflow map, a state table
  per thread (calling out anything stalled), or a chart of the single number
  that matters usually scans faster than status paragraphs. Right after the
  decisions, it gives the reader the whole state before any detail. On
  exploratory work, `% complete`, burndowns, pie charts, and Gantt charts
  rarely help unless there is a real external date chain. The explainer
  pieces (`resources/walkthrough.md`, `resources/diagrams.md`,
  `resources/media.md`) work here too.
- **Compact tables for live details.** Below a picture, small tables or
  one-liners can cover whichever of these apply: what's currently running (every
  running agent, with what it's doing and an id to check on it, and no state
  column when the list holds only what's running, so all active work shows in
  one place), current results (drafts,
  docs, branches, PRs, or releases with state and link), and where the work
  lives (relevant local paths, branches, or links). Show each fact in one
  place: a PR that a `.request` entry already links needs no results row.
- **Where each ask stands.** When the work answers particular asks from the
  reader, a `.request` per ask, headed in their own words, lets them scan
  their asks in seconds. A status alone ("merged in PR #318") means nothing to
  a reader who has lost the thread, so say what the ask means for them in
  plain words, then where it stands, with a link to more where it helps. They
  remember how things were when they asked, so a "before" usually says
  nothing; add a `<div class="before">` and `<div class="now">` only when the
  change is the news and the reader couldn't picture it otherwise:

  ```html
  <div class="request" data-updated="2026-12-08T15:40">

  ### Stop the export timing out on large accounts

  Large accounts no longer hold up the nightly export: it streams each account, and
  the largest finishes in 40 seconds in staging. PR #318 is in review.

  </div>
  ```

- **Keeping cards visible and scannable.** Folding long background inside an
  item usually works better than hiding whole sections behind tabs or
  collapsing them when a page feels long. Resolved items (`data-done`) move into
  the collapsed **Answered (N)** section below the open items; putting the
  outcome first (`**Answered: EU first.**`, plus the reader's note if it changes
  what happens next) makes each resolution easy to verify when opened.
- **Depth one click away.** When the reader has to check behavior, rules or
  tradeoffs before trusting or approving something, a detail page beside
  `index.html`, linked from the item or ask, holds what one line can't: a
  diagram, a before-and-after of behavior, the exact output. One page per
  topic, shared by the items and asks it covers, beats one thin page per
  line. Copied from `history.html` (the starter's no-items page), it shares the
  page's look and publishes with it.

## A Companion History Page

The starter includes a `history.html` beside `index.html`, linked from the top
bar, if you want to keep the main page focused on current state while still
recording how the work got here. One pattern that stays readable: a few
chapters, newest last, each a heading and a short paragraph on what happened
and what it decided (not a log of every step), with a `.timeline` ordered list
at the top linking to each chapter. Rewriting the newest chapter while that
phase is still moving, and starting a new one when the work turns a corner (a
new phase, a release, a change of direction), keeps the arc clear without
turning into a log. If the work is short or doesn't need history, drop
`history.html` and its top-bar link.
