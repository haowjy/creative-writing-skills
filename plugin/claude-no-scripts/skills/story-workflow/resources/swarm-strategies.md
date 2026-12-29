# Fiction Swarm Strategies

Load `/creative-writing-skills:swarm` for the ledger, fan-out, draining, and reporting mechanics. This
page maps its shapes onto fiction. Tell the author the lanes (each worker's one
job) in a line or two as it starts.

## What to Keep Out of a Swarm

Keep a single continuous scene or chapter draft with one writer. Voice, rhythm,
and cause and effect build from beat to beat, so passages written in parallel
leave audible seams and drifting facts.

## Where `/creative-writing-skills:swarm` Fits Fiction

- **Race (competing takes):** several `writer`s each draft the same scene or
  opening whole, each changing one concrete variable (POV distance, entry
  point, register, reveal timing, or model family). Set what decides between
  them first (voice fidelity, reader pull, causal clarity), so the choice isn't
  made by whichever take you read last.
- **Partition (review council):** blind `reader-sim` runs and `critic` lanes
  read the same version of the draft in parallel (`reader-sim` as a `prose`
  clean read, `critic` in full). The readers differ by persona and get
  no question, since a question tells them what to look for; each `critic` gets
  a different one (causality and grounding, voice and prose, continuity across
  the KB). Repeating one question on another provider's model buys a second
  opinion with different blind spots, at the cost of a full pass.
- **Partition (multi-chapter audit):** divide finished chapters into slices that
  don't overlap and check each for continuity, timeline, setup and payoff, or
  vocabulary. Reconcile the slices yourself: a contradiction between two slices
  is invisible from inside either one.
- **Expand (before the prose):** `web-researcher` workers (loading
  `/creative-writing-skills:creative-research`) on independent factual questions, or `brainstormer`s on
  distinct story angles (on different model families where available), before
  committing to an outline.

## Briefs, Files, and the Final Check

- **Every worker gets a limited view on purpose.** Each `writer` gets only what
  the POV character or narrator can know, and each blind `reader-sim` only the
  clean draft, the persona, and what that reader knows (`/creative-writing-skills:story-memory`).
  Critics are briefed on the author's intent.
- **Keep parallel `reader-sim` runs from colliding:** omit a write path on
  parallel `reader-sim` lanes so they don't overwrite the same reader-memory
  file, and collect their returned reports into the ledger yourself. Give each
  `critic` its own notes file and tell it to leave no margin comments, so
  parallel critics don't pile them up.
- **Each `writer` in a race gets its own draft** (`/creative-writing-skills:draft-separately`).
  Workers splitting one change across chapters, as in a cast
  rename, share a draft and each own different chapters.
- **The final verifier checks your synthesis** against the reports and the page,
  and catches minority findings you dropped or evidence you misread. Use
  `web-researcher` (loading `/creative-writing-skills:creative-research`) for a research synthesis and a
  fresh `critic` for claims about the story, with `/creative-writing-skills:shared-dao` for canon and
  vocabulary. Work too small to need this check is better run as ordinary
  parallel agents.
