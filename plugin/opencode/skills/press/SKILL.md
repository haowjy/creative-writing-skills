---
name: press
description: |
  Load for nonfiction (articles, essays, profiles, speeches, docs, READMEs, explainers, tutorials, reviews, and research pieces): reader jobs, five craft levers, vetted sources, nonfiction AI tells, structure-first revision, and fresh-eyes checks.
metadata:
  type: reference
---

# Press

For articles, essays, profiles, speeches, docs, READMEs, explainers, tutorials,
reviews, and research pieces. Pairs with `/creative-writing-skills:draft-separately` and
`/creative-writing-skills:iceberg-theory`. Start from what the writer brought (research, framing, lived
material, or a draft to write or review).

## Reader Job and Levers

Start from **what the reader came to do and what they already know**. Don't
force every piece into a thesis-first analytical post: leading with the point
fits readers who came to decide, act, or look something up, and fights readers
who came to live through a story, think alongside someone, or be moved.

Set five levers from the writer's material and intent — state the settings that
shape the piece (and share an outline on substantial pieces or rewrites) before
drafting, and ask only when a different answer would change the piece (forms
below are example settings, not templates):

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
  authority. Ask the writer for real material rather than stretching beyond what
  the sources support.
- **Distance and proportion:** live scene vs. summary, concrete case vs.
  explanation, and what to leave for the reader to connect. Keep one reader
  job in charge: mixing scene and digression works when they serve one job,
  while stuffing background explanation into step-by-step instructions breaks
  both.
- **Stance and voice:** guide, peer thinking aloud, witness, advocate, or
  critic, and how exposed or certain the writer is. Match the writer's register
  and cadence from their existing pieces or style notes (load `/creative-writing-skills:style-creator`
  when extracting or calibrating the writer's voice). Protect first-person
  voice, real disagreement, and earned conclusions when revising: even light LLM
  edits strip pronouns, inflate modifiers, and pull open arguments toward safe
  fence-sitting, so diff claims and voice after editing, not just grammar.

## Sources and Research Notes

**Never invent witnessed scenes, quotes, or personal anecdotes.** Check
`AGENTS.md` and list top-level files before writing to find where the project
keeps research notes and drafts (for example `research/`, `sources/`, `notes/`,
or `kb/`). In a writing project whose `AGENTS.md` doesn't record the layout yet,
or when folders move, note it there so later sessions find them. Keep source
notes in separate files from the prose itself (inside the draft bundle when new
or changed for this draft).

- **Read the primary subject firsthand.** Before outlining or drafting about the
  writer's own work (their files, code, skills, history, or earlier posts) or a
  specific work under review, read for yourself the parts the piece describes,
  quotes, or judges. Use summaries only to locate them, not to draft from. For
  tutorials, quickstarts, and READMEs, run the commands and verify the paths you
  document rather than copying them on trust.
- **Separate receipts from on-page citations.** Back factual claims, figures,
  and quotes with saved source notes carrying a locator (URL, or
  title/page/date for print and interviews) and what was actually read (full
  page, abstract, or snippet). Keep receipts in notes; match on-page citations
  to the form and reader — link sparingly and naturally in essays and blog posts
  rather than turning prose into a literature review.
- **Vet sources before putting them on the page.** Cite where a claim started
  rather than who repeated it. Verify factual claims, figures, quotes, and
  technical premises the writer themselves brings in chat or notes against
  primary sources too — angle, voice, and judgment calls are the writer's,
  facts aren't; flag what doesn't hold before drafting on it. Before putting a
  link or quote on the page, read the passage around it and any caveats
  recorded in its note: it must support the sentence it's attached to, and be
  current where the field moves fast. When relying on a vendor's argument or
  benchmark, note their interest. In essays and posts, choose sources this
  reader will recognize or can judge. Quote contrary evidence as contrary
  evidence.
- **State honest boundaries of evidence.** When sources disagree, record both
  and say which is more current or authoritative. Flag unsupported claims, stale
  numbers, and missing evidence rather than smoothing gaps behind authoritative
  tone.

## Structure Before Polish

Once research is done and before drafting or revising prose (skip for a tiny
requested fix), load `/creative-writing-skills:writing-principles` and `/creative-writing-skills:llm-writing`.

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
- **Tutorial, how-to, docs, and explainer:** blurring studying with working
  (explanation dumped into steps), wrong assumed starting knowledge, or too
  many new ideas introduced at once. In a multi-page docs set (a README plus
  companion docs), give each page one clear job so readers know where to start
  and where to go deeper.
- **Criticism and review:** balanced pros-and-cons without quoting or pointing
  closely at the work itself.

### AI Tells in Nonfiction

Flag and cut these when they cost *this* reader specificity, clarity, or voice:

- **Sanded-down specifics:** named people, places, mechanisms, real numbers, and
  quotes smoothed into generic categories, or asserting that something
  *"matters"* or *"fails"* without the concrete case that proves it.
- **Impersonal compression and prestige register:** stacked participial tack-ons
  (*"...while underscoring..."*), heavy nominalizations, abstract `that`-clause
  subjects, and literary flourish on plain technical or blog prose.
- **Formulaic openings, symmetry, and closers:** throat-clearing warmups (*"As
  [trend] continues to evolve..."*), rigid preview-three-points-and-restate
  templates, sections forced to match in shape or length, and *"challenges and
  future prospects"* or engagement-question endings.
- **Markdown bleed and rhetorical tics:** unrequested bold lead-ins, formulaic
  three-item lists, and inflated rhetorical fireworks in speeches.

## Fresh Eyes

You can't read your own draft as a stranger would. Before showing a full draft
or major rewrite (not a quick edit, or a sketch the writer asked to see raw),
give a fresh reader a clean read (`/creative-writing-skills:iceberg-theory` § Working Notes and Clean
Reads), and run `/creative-writing-skills:ai-checker`. Leave prior scores, your defense of the piece,
and shorthand the reader wouldn't know out of what you hand the fresh reader.
Don't edit the draft while a reader has it.

- **Docs, explainers, and tutorials:** open `/creative-writing-skills:llm-writing`
  `resources/cold-read.md` and spawn `cold-reader` to find where a stranger
  stalls.
- **Everything else:** a blind `reader-sim`, briefed as the target reader,
  reports where they lose interest or trust. Add `cold-reader` when
  comprehension is in doubt, and take only its comprehension findings, not cuts
  to the writer's voice.

Judge each finding, revise, and tell the writer what you rejected and why
(re-run a fresh reader only after a structural rewrite). Without subagents,
offer a clean draft for a fresh chat, and run a separate comprehension and AI
tells pass yourself. Only the writer can start `/creative-writing-skills:writing-loop`. If they ask for
a loop in ordinary words, ask them to invoke it.
