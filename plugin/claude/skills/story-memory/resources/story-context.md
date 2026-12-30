# Story Context

What to pass when you hand story work to another agent.

## Ways to Pass Context

- **Files** are the default: chapters, outlines, wiki pages, style, character
  state. They are stable, inspectable, and survive compaction. Pass the ones
  that matter to this job.
- **The conversation** holds what nobody has written down, such as why the
  author picked this angle and what they rejected. Carry it into the agent
  where your runtime can, or summarize it in the brief.
- **Write it down first** when a worker could otherwise contradict it. A story
  decision that lives only in chat gets paraphrased or dropped on the way. Put
  it in the project's files and pass the file.

## What Each Agent Needs

### Writers

Enough to stay in voice and on canon:

- **The draft to write in** (`/creative-writing-skills:draft-separately`) and the chapter's path in it.
- **Scene brief or outline:** the chapter's `.context/` beat/outline note (when
  POV-safe; if its inline comments carry secrets or future twists, copy
  only POV-safe beats into the brief instead of passing the file) with what
  happens, the beats to hit (marking which ones the author confirmed), and what
  the scene is for, such as pushing the plot or an easy evening with the cast.
  Give no word count unless the author asked for one: a writer told a length
  writes to the number, not the scene.
- **Effect and undecided choices:** what the prose should do to a reader, what
  to leave ambiguous, and which parts of the plan are still trials.
- **Inline comments and links:** follow `/creative-writing-skills:iceberg-theory` (including its
  POV-limited linking and concealed-identity rules). When passing excerpts
  instead of full project files, list exact relative link targets for entities,
  notes, or safe outline beats, and tell a POV-limited writer (on drafts and
  revisions alike) not to open unpassed linked pages.
  - **Revision, nothing hidden from the POV:** pass the chapter `full`, so the
    writer sees the inline comments and updates them.
  - **Revision, inline or margin comments hold secrets:** pass a `prose` clean
    read (in Meridian Flow, tell it `format: "prose"`, which keeps hidden inline
    comments and unchanged links; elsewhere, pass a `clean_read.py` copy and
    fold the prose back). State fragile-line constraints and margin-comment
    requests in POV-safe terms in the brief, tell the writer not to read margin
    comments or add inline comments, and update affected inline comments
    yourself afterward.
- **Style:** the narrator's voice guide (`kb/styles/<voice>.md`), **2 rotating
  verbatim sample slices** from `kb/samples/` or the guide's excerpt bank (with
  an anti-copy note: match cadence and transitions without reusing names,
  imagery, or lines), the **Character Voice Sheets**
  (`kb/styles/characters/<name>.md`) for every speaking character in the scene
  (`/creative-writing-skills:style-creator`). Pass `kb/styles/style-sheet.md` to `critic` instead, so
  numeric baselines and defensive copyedit lists stay out of drafting (note any
  drafting-time formatting rule, such as US/UK spelling or thought styling, in
  one line in the narrator voice guide or brief).
- **Character state** for whoever appears, plus each speaker's knowledge
  limits **copied from** the project's `common-knowledge.md` (`/creative-writing-skills:worldbuilding`)
  when the scene spans social tiers, regions, or insider knowledge. Don't pass
  the whole page to a POV-limited writer: its exception links can point to who
  is hiding what.
- **Continuity anchors:** the chapter or scene just before, plus closed-arc or
  prior-chapter catch-up summaries (for a POV-limited writer, copy out only the
  entries its POV character could know) for older history instead of
  attaching long stretches of earlier chapters. When a beat from an older
  chapter needs exact wording, point to its `#heading` section or `#:~:text=...`
  quote anchor so the writer reads only that passage. For a POV-limited writer,
  give neighboring chapters as `prose` clean reads (`/creative-writing-skills:iceberg-theory`) so their
  inline comments cannot leak secrets.
- **Vocab:** the entries for invented terms, faction and magic names, titles, and
  relationship labels the scene uses. Pass them rather than sending the writer
  to `/creative-writing-skills:shared-dao`, whose lookups can reach terms the POV character hasn't
  learned.
- **Research facts:** pass the usable facts from research, not the research note
  itself, when the note discusses unrevealed plans or future twists.

**Limit the brief to what the POV character or narrator can know** when hidden
facts could steer the prose. A writer told a secret and told not to reveal it
still writes toward it, so in limited POV leave out-of-POV secrets, unrevealed
plans, and future twists out of the brief and every attached file (pass
excerpts, not pointers to a full outline or another character's page). In
omniscient or retrospective narration, include what the narrator knows and may
foreshadow while still holding back anything the writer shouldn't prematurely
give away. Keep what the character can observe, even when its cause is secret.
Supply any missing fact the writer flags.

A writer limited this way works from the voice evidence you pass. Don't tell it
to load `/creative-writing-skills:worldbuilding` (whose lookup rules can send it into files you left
out on purpose) or `/creative-writing-skills:character-sim`.

Check what else the agent will see: inherited history, project instructions
that load by themselves (`AGENTS.md`), and memory. Most harnesses still inject
the project's `AGENTS.md` regardless of working directory, so keep plot
summaries, twists, and hidden facts out of `AGENTS.md` for POV-isolated
drafting — and for blind `reader-sim` outside Meridian Flow (Meridian Flow
skips auto-loaded `AGENTS.md` for `reader-sim` and `character-sim`). If
`AGENTS.md` contains spoilers the agent must not see, run the pass outside the
project or label the output **not POV-isolated** / **non-blind**. Drafts that
don't need isolation can simply be told where to look for background.

### Critics

The full draft, premise, outline, or beat sheet **with its inline comments
intact** (in a draft, its path in that draft — no clean copy needed, so `critic`
sees outline metadata, fragile-line guards, and what the inline comments claim the page
does), plus what this critic judges it against (all of it, unless the brief
narrows the review to one topic) and a fresh path for its notes:

- **Scene brief or outline** (for prose drafts) and the **author's intent**, to
  check whether the work did what it set out to do. Say when a chapter is meant
  to be quiet, or the critic has to guess.
- **Style**, for voice (`kb/styles/` voice guides, per-speaker sheets, and
  `kb/styles/style-sheet.md` so deliberate voice exceptions aren't flagged)
- **Prior chapters**, for structure, pacing, character and continuity: a critic
  can't tell a rest from a stall without the chapters around it
- **Character state**, for character and continuity
- **Canon, timeline, and vocab pages** the work touches, for continuity; a
  cross-project check can follow the kb's links itself
- **The project's research folder** (such as `kb/research/`), to check facts
- **Known project issues** (such as `kb/issues/`), so it can tell recurring
  project tics from deliberate style choices. Leave prior scores, round numbers,
  and earlier verdicts, notes, and margin comments on this same artifact out of a
  fresh critic's brief
  so they don't anchor its judgment; compare reports across rounds yourself.

Name the skills the review needs: `/creative-writing-skills:creative-writing-craft` for structure,
prose, voice, editorial review, developmental, or line edits; `/creative-writing-skills:rethink` for a
premise, plot, or angle rethink (pass the draft, notes, outlines, plans, and
the author's goal, with explicit license to challenge settled choices and skip
line edits — leaving out your own diagnosis and leaned-toward directions);
`/creative-writing-skills:worldbuilding` when auditing world contracts, social/cultural priors, or
who-knows-what boundaries; `/creative-writing-skills:shared-dao` for continuity and editorial review; `/creative-writing-skills:ai-checker` for
cadence where there is a local shell. For continuity, say whether to check one
chapter against its neighbors or follow the kb's links across the project. Hide
authorship labels when asking a critic to compare takes.

### Reader-Sim

Pass three things: the artifact under test as a `prose` clean read (draft,
premise, outline, or beat sheet without its inline comments or internal links,
as `/creative-writing-skills:iceberg-theory` says for your app), the reader persona, and what this
reader already knows. Match the persona to the project's intended audience(s) or
demographic(s); when the audience is multiple or broad, vary contrasting personas
across passes instead of averaging them.

For ongoing chapters, brief what the reader already knows from the project's
**reader-memory entries** (`resources/kb-layout.md`) — closed-arc rollups plus
prior chapter entries up through Chapter N-1 (and a `prose` clean read of
Chapter N-1 when recent voice or detail matters) — instead of summarizing from
`kb/` or your own memory, which leaks canon and intent. Name every file by its
path; `.context/` also holds outlines and secrets. Where entries don't exist
yet, pass `prose` clean reads of those earlier chapters. Pass a target write
path (inside the chapter's draft when unaccepted so it lands on acceptance and
vanishes if discarded) to the main-persona `reader-sim` on every chapter-prose
read; later review rounds replace the entry from scratch without reading the
prior round's file. On an arc's final chapter, also pass that arc's rollup path
so the reader writes the closed-arc recap. Omit the write path on parallel
second opinions, swarms, or standalone pitch/outline tests so readers don't
overwrite each other. Never let the lead or `sweeper` edit reader-memory entries
or inject verdicts, intent, or unrevealed canon into them. When a revision to
Chapter K changes what a reader learns or expects, leave entries from Chapter
K+1 onward out of briefs while the revision is still a draft; once accepted,
delete entries from Chapter K onward (and any arc rollup covering it) and
rebuild them via a blind `reader-sim` pass (one reader can rebuild several
chapters sequentially).

When an outline or beat sheet follows `/creative-writing-skills:iceberg-theory` (events on the surface,
rationale and metadata in inline comments), `prose` strips it automatically; if
an outline puts scene purpose, intended reader questions, withheld facts, or
confirmed/trial marks in visible text, pass a stripped copy holding only what
happens in order. Author intent, writer rationales, chat
history, margin comments, prior review scores, round numbers, and verdicts stay
out, and so does the doubt that made you run it — and when testing prose,
outlines and beat sheets stay out too: a reader told what to look for is no
longer blind. Check the doubt against its report yourself (load `/creative-writing-skills:story-review`
for weighing `reader-sim` signal). Outside Meridian Flow, `reader-sim` does not
skip auto-loaded `AGENTS.md`, so check what else it will see as for writers
above.

### Character-Sim

Pass the character, the story moment, the scenario or pressure they face, and
the **POV-safe story-note context they actually live in** (remember
`character-sim` never searches story notes on its own):

- **Voice & state:** their voice sheet file (`kb/styles/characters/<name>.md`
  or the project style file), their character sheet (`kb/characters/<name>.md`),
  own secrets included — `character-sim` reads passed character and reference
  sheets with `format: "full"` and may follow linked notes about things the
  character knows, so excerpt a page when it holds plans for them,
  later-chapter canon, or facts/links they shouldn't know yet — and explicit
  paths to that character's closed-arc rollups plus prior chapter memory entries
  up to that moment where maintained (`resources/kb-layout.md`).
- **World, vocab & who they're facing:** story-note files (excerpting any page
  that holds plans or facts they wouldn't know yet) for the other characters in
  the scene (as this character knows them), relevant world, faction, or rules
  pages they grew up knowing, `kb/vocab.md` terms and forms of address they use,
  and this character's slice **copied from** `kb/world/common-knowledge.md`
  (don't pass the whole page if its exception links reveal who is hiding what),
  plus any limits the author set on content or language.

Pass a target write path for that character's entry (inside the draft when
unaccepted) only once the scene or chapter is drafted — along with a `prose`
clean read of the parts this character was present for (in Meridian Flow, the
chapter's own path: default `read: prose` hides inline comments and internal
links, so make no copy) — so the sim records how drafted events shifted their
beliefs,
suspicions, or wants and flags any line or move that broke their voice, agency,
or knowledge/memory; on an arc's final chapter, also pass that arc's rollup path
(`<arc>.<character>-memory.md`). Omit the write path on pre-draft voice
discovery or exploratory riffs so improvised conversation never lands as lived
history. When a revision to Chapter K changes what that character witnessed or
learned, leave entries from Chapter K+1 onward out of briefs while it is a
draft, and delete and rebuild from Chapter K onward (plus any arc rollup
covering it) once accepted. Leave out the planned outcome and your doubt about
it: a sim told the character forgives him will forgive him.

### Brainstorming Passes

Constraints, not answers:

- **The question being explored**, scoped tightly
- **The author's own sparks and "definitely nots"**, marked as theirs. Leave your own pitches out.
- **What limits the answer:** character state, timeline, prior decisions
- **What's been rejected**, so they don't propose it again
- **Existing vocab**, so they don't coin a second name for something

Leave out the full project history: workers who receive it tend to return
conservative ideas that fit neatly into existing patterns.

### Researchers

For `web-researcher` loading `/creative-writing-skills:creative-research` (and `/creative-writing-skills:research-web`):

- **Territory and question:** one concrete, non-overlapping scope (real-world
  events/primary sources/legends, domain mechanics, or comparable works and
  reader reception)
- **Story stakes and constraints:** what the story is trying to make a reader
  feel, hard constraints, and current assumptions to pressure-test for
  contradictions
- **What you already have:** relevant prior research paths so it builds on them
  instead of repeating them
- **Output path:** exact file path for the report (and its sibling `sources/`),
  leaving shared indexes and `AGENTS.md` to the caller

### Knowledge Maintenance

- **Fact extraction:** the accepted chapters (or, inside a draft, that draft's),
  plus the canon, timeline, and vocab files to check for duplicates
- **KB restructuring:** the full kb directory, since rebuilding links needs all
  of it
- **Mining past sessions:** the prior run where your runtime can carry it, or
  the saved notes and transcripts, plus the kb paths where findings belong

## Habits to Brief Around

Where you choose the agent's model, put the lines for that model in the brief:

- **Writers**
  - `neon`: give it the voice guide and two finished chapters to read first.
  - `astra`: forbid runs of one-line paragraphs, stock character names, and softened dark stakes.
  - `carbon`: steer closely; it turns a beat list into a shopping list.
  - `glm`: guard against purple prose, weak dialogue tags, and a drift toward the positive.
  - `kimi`: watch for drifting from instructions and closing on epigrams.
  - `grok`: watch for sparse dialogue and purple prose.
  - `fable`: watch for repeated "not X; it was Y" sentences.
  - `glm-flash`: runs long and may sidestep explicit scenes.
- **Critics:** check outside facts from `carbon` and `glm` yourself. `grok` gives up valid
  notes when argued with.
- **Reader-sim:** `fable` can drift from reading into critique.
- **Character-sim**
  - `kimi`: forbid scripting the other speaker's moves.
  - `sol`: may treat fictional grief as a real crisis.
  - `deepseek`: long scenes can drift into report-like wording.
  - `glm-flash`: runs long, and breaks character under out-of-character pressure.
- **Brainstormers**
  - `astra`: may soften a dark premise into a family rescue or a cozy setting.
  - `fable`: pulls toward a folk-tale tone.
  - `glm`: watch for endings built on an inherited object.

`opus` and `fable` may refuse dark or explicit material, and `neon` can near content limits.
When one does, run the pass on another model.

## Between Passes

Carry forward what the last pass learned: the files it made, and the reasoning
behind them. A writer making targeted revisions needs what the prior draft
discovered. For a cold redraft, give the normal writer brief (§ Writers), plus
what the prior draft failed to land and any lines worth saving. Leave out the
rejected draft and the chat history.

Settle names, or pick the working name (`/creative-writing-skills:worldbuilding` § Names and Working
Placeholders), before handing off. When the author chooses or corrects a term,
record the canonical name, its meaning, aliases still in use, and what it
doesn't cover; a worker with two names in front of it will use both.
