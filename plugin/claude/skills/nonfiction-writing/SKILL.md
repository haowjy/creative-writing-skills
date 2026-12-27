---
name: nonfiction-writing
description: |
  Load when planning, researching, drafting, or revising nonfiction: articles, essays, profiles, speeches, explainers, tutorials, reviews, and research pieces. Covers reader jobs, craft levers, sourced research notes, form failure modes, and structure-first revision.
metadata:
  type: reference
---

# Nonfiction Writing

For articles, essays, profiles, speeches, explainers, tutorials, reviews, and
research pieces. Pairs with `/creative-writing-skills:writing-principles` (its nonfiction resource for
reader trust and empirical AI tells) and `/creative-writing-skills:llm-writing` for reader framing and
plain word choice, `/creative-writing-skills:draft-separately` for what goes in a draft and what goes
straight onto the writer's page, and `/creative-writing-skills:iceberg-theory` for inline comments,
cross-linking, clean reads, and margin comments. Start from what the writer brought (research,
framing, lived material, or a draft to write or review) and stop when it's done.

## Reader Job and Levers

Start from **what the reader came to do and what they already know**. Don't
force every piece into a thesis-first analytical post: leading with the point
fits readers who came to decide, act, or look something up, and fights readers
who came to live through a story, think alongside someone, or be moved.

Set five levers from the writer's material and intent (ask only when a
different answer would change the piece; forms below are example settings, not
templates):

- **Where the point lands:** stated early (briefs, arguments, how-tos), earned
  late or discovered on the way and left partly open (personal or exploratory
  essays, narrative pieces), or oscillating between *what is* and *what could
  be* (speeches, persuasive pieces). Any form can open without a thesis; none
  can open without a reason to read on.
- **What pulls the reader forward:** a task to finish, an open question, a
  sequence of events (*anecdote* alternating with *reflection*), contrast, or
  the company of a specific mind.
- **What earns belief:** reasoning and numbers, witnessed scenes and lived
  experience, direct quotation from the work being judged, or earned speaker
  authority. **Never invent witnessed scenes, quotes, or personal anecdotes**;
  ask the writer for real material or stay in the register the sources support.
- **Distance and proportion:** live scene vs. summary, concrete case vs.
  explanation, and what to leave for the reader to connect. Keep one reader
  job in charge: mixing scene and digression works when they serve one job,
  while stuffing background explanation into step-by-step instructions breaks
  both.
- **Stance and voice:** guide, peer thinking aloud, witness, advocate, or
  critic, and how exposed or certain the writer is. Match the writer's register
  and cadence from their existing pieces or style notes (load `/creative-writing-skills:style-creator`
  when extracting or calibrating the writer's voice), and protect their
  stance and pronouns when revising (`/creative-writing-skills:writing-principles` nonfiction guide).

## Sources and Research Notes

Check `AGENTS.md` and list the project before writing to find where it keeps
research notes and drafts (for example `research/`, `sources/`, `notes/`, or
`kb/`). When the layout isn't recorded yet, or folders move, note it in
`AGENTS.md` so later sessions find them. Keep source notes separate from the
draft.

- Back factual claims, figures, and quotes with saved source notes that carry a
  locator (URL, or title/page/date for print and interviews) and note what was
  actually read (full page, abstract, or snippet).
- Cite where a claim started rather than who repeated it. When sources
  disagree, record both and say which is more current or authoritative.
- Flag unsupported claims, stale numbers, and missing evidence. Confident prose
  over a gap costs the reader's trust in everything around it.

## Structure Before Polish

Judge whether the piece does its reader job and whether the evidence holds
before polishing sentences; polish spent on a section that gets cut or moved is
wasted. Check the failure mode that breaks the kind of piece you're writing:

- **Argument and research:** hollow concessions (*"balanced, complementary
  approach"*) instead of meeting the strongest objection on its own ground;
  unbacked claims or smoothed uncertainty; claims shifting silently during
  editing.
- **Narrative, profile, and memoir:** real material forced into a neat arc,
  one vivid anecdote standing in for a typical case, or events with no turn or
  insight (situation without a story).
- **Exploratory essay:** turns that teach nothing, or retreating to *"it's
  complex"* instead of naming what changed.
- **Speech and persuasive:** essay prose written for the eye instead of the
  ear, too many ideas for a listener who can't reread, or spelling out
  conclusions the audience should draw.
- **Tutorial, how-to, and explainer:** blurring studying with working
  (explanation dumped into steps), wrong assumed starting knowledge, or too
  many new ideas introduced at once.
- **Criticism and review:** balanced pros-and-cons without quoting or pointing
  closely at the work itself.

After drafting or making targeted edits to a draft or outline, reread the
changed section whole for logical and factual sense, edit-boundary seams
(duplicated phrases, orphaned references, broken links), and inline-comment
sync before handing it back.

## Fresh Eyes

You can't read your own draft as a stranger would. Pass a fresh reader clean
prose (`/creative-writing-skills:iceberg-theory`) without prior scores, round numbers, or your defense of why it works. Run
the outside read whose question you need answered:

- `cold-reader` finds where a stranger stops following, and wording that only
  makes sense inside your conversation (`/creative-writing-skills:llm-writing` cold-read guide).
- A blind `reader-sim` reports how a particular target reader experiences the
  piece (using its nonfiction lens).

Without subagents, check comprehension yourself in a separate pass, or offer a
clean draft for a fresh chat.
