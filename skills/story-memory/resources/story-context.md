# Story Context

What to pass when you hand story work to another agent.

## Ways to Pass Context

Pass the relevant project files; summarize unwritten chat context (why this
angle, what was rejected) in the brief, and write down any story decision a
worker could contradict before spawning.

## What Each Agent Needs

### Writers

Enough to stay in voice and on canon:

- **The draft to write in** (`/draft-separately`) and the chapter's path in it.
- **Scene brief or outline:** the chapter's `.context/` beat/outline note with
  what happens, the beats to hit (marking which ones the author confirmed), and
  what the scene is for, such as pushing the plot or an easy evening with the
  cast. Give no word count unless the author asked for one: a writer told a
  length writes to the number, not the scene.
- **Effect and undecided choices:** what the prose should do to a reader, what
  to leave ambiguous, and which parts of the plan are still trials.
- **Inline comments and links:** follow `/iceberg-theory` (including its
  POV-limited linking rules). For a revision, pass the chapter `full` so the
  writer sees what the inline comments protect. When passing excerpts instead of
  full project files, list exact relative link targets for entities, notes, or
  safe outline beats.
- **Style:** the narrator's voice guide (`kb/styles/<voice>.md`), **2 rotating
  verbatim sample slices** from `kb/samples/` or the guide's excerpt bank (with
  an anti-copy note: match cadence and transitions without reusing names,
  imagery, or lines), the **Character Voice Sheets**
  (`kb/styles/characters/<name>.md`) for every speaking character in the scene
  (`/style-creator`). Pass `kb/styles/style-sheet.md` to `critic` instead, so
  numeric baselines and defensive copyedit lists stay out of drafting (note any
  drafting-time formatting rule, such as US/UK spelling or thought styling, in
  one line in the narrator voice guide or brief).
- **Character state** for whoever appears, plus each speaker's knowledge limits
  from `common-knowledge.md` (`/worldbuilding`) when the scene spans social
  tiers, regions, or insider knowledge.
- **Continuity anchors:** the chapter or scene just before, plus closed-arc or
  prior-chapter catch-up summaries for older history instead of attaching long
  stretches of earlier chapters. When a beat from an older chapter needs exact
  wording, point to its `#heading` section or `#:~:text=...` quote anchor so the
  writer reads only that passage.
- **Vocab:** the entries for invented terms, faction and magic names, titles,
  and relationship labels the scene uses.

**Limit the brief to what the POV character or narrator can know** when hidden
facts could steer the prose. A writer told a secret and told not to reveal it
still writes toward it, so in limited POV leave out-of-POV secrets, unrevealed
plans, and future twists out of the brief and every attached file (pass
excerpts, not pointers to a full outline, summary, research note, or another
character's page). In omniscient or retrospective narration, include what the
narrator knows and may foreshadow while still holding back anything the writer
shouldn't prematurely give away. Keep what the character can observe, even when
its cause is secret, and supply any missing fact the writer flags. Four easy
leaks to block when isolating a writer:

- **Chapters with secret comments or links:** pass a `prose` clean read
  (`format: "prose"` in Meridian Flow) for neighboring chapters and for any
  revision whose inline comments, margin comments, or links hold secrets the
  writer mustn't see — on a revision, put what those comments protect or ask for
  in the brief without the secret, and tell the writer to leave both kinds of
  comment to you.
- **`common-knowledge.md`:** copy only the speakers' slices — the whole page's
  exception links can reveal who is hiding what.
- **Lookup skills:** don't tell a POV-limited writer to load `/worldbuilding`,
  `/shared-dao`, or `/character-sim`, whose lookup rules can pull in unpassed
  files.
- **Auto-loaded context:** check inherited history and `AGENTS.md` for spoilers;
  outside Meridian Flow, harnesses auto-load `AGENTS.md` for writers and
  `reader-sim`, so run outside the project or label the output **not
  POV-isolated** / **non-blind** if `AGENTS.md` contains spoilers.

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

Name the skills the review needs: `/creative-writing-craft` for structure,
prose, voice, editorial review, developmental, or line edits; `/rethink` for a
premise, plot, or angle rethink (pass the draft, notes, outlines, plans, and
the author's goal, with explicit license to challenge settled choices and skip
line edits — leaving out your own diagnosis and leaned-toward directions);
`/worldbuilding` when auditing world contracts, social/cultural priors, or
who-knows-what boundaries; `/shared-dao` for continuity and editorial review; `/ai-checker` for
cadence where there is a local shell. For continuity, say whether to check one
chapter against its neighbors or follow the kb's links across the project. Hide
authorship labels when asking a critic to compare takes.

### Reader-Sim

Pass three things: the artifact under test as a `prose` clean read (draft,
premise, outline, or beat sheet without its inline comments or internal links,
as `/iceberg-theory` says for your app), the reader persona, and what this
reader already knows. Match the persona to the project's intended audience(s) or
demographic(s); when the audience is multiple or broad, vary contrasting personas
across passes instead of averaging them.

For ongoing chapters, brief what the reader already knows from the project's
**reader-memory entries** (`resources/kb-layout.md`, lifecycle under § Memory
Entries below) — closed-arc rollups plus prior chapter entries up through
Chapter N-1 (and a `prose` clean read of Chapter N-1 when recent voice or detail
matters) — instead of summarizing from `kb/` or your own memory, which leaks
canon and intent. Name every file by its path; `.context/` also holds outlines
and secrets. Where entries don't exist yet, pass `prose` clean reads of those
earlier chapters. Pass a target write path to the main-persona `reader-sim` on
every chapter-prose read; omit it on parallel second opinions, swarms, or
standalone pitch/outline tests so readers don't overwrite each other.

`prose` strips `/iceberg-theory` outlines automatically; if a legacy outline
puts rationale or metadata in visible text, strip it to events only. Author
intent, writer rationales, chat history, margin comments, prior review scores,
round numbers, and verdicts stay out, and so does the doubt that made you run it
— and when testing prose, outlines and beat sheets stay out too: a reader told
what to look for is no longer blind. Check the doubt against its report yourself
(load `/story-review` for weighing `reader-sim` signal).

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

Pass a target write path for that character's entry (§ Memory Entries below)
only once the scene or chapter is drafted — along with a `prose` clean read of
the parts this character was present for (in Meridian Flow, the chapter's own
path) — so the sim records how drafted events shifted their beliefs, suspicions,
or wants and flags any line or move that broke their voice, agency, or
knowledge/memory. Omit the write path on pre-draft voice discovery or
exploratory riffs so improvised conversation never lands as lived history. Leave
out the planned outcome and your doubt about it: a sim told the character
forgives him will forgive him.

### Memory Entries

Target write paths for `reader-sim` and `character-sim` go inside the chapter's
draft when unaccepted (so they land on acceptance and vanish if discarded);
later review rounds replace the entry from scratch without reading the prior
round's file. On an arc's final chapter, also pass that arc's rollup path. Never
let the lead or `sweeper` edit `*-memory.md` entries or inject verdicts, intent,
or unrevealed canon into them. When a revision to Chapter K changes what the
reader or character learns, leave entries from Chapter K+1 onward out of briefs
while it is a draft; once accepted, delete entries from Chapter K onward (plus
any arc rollup covering it) and rebuild them via a fresh sim pass.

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

For `web-researcher` loading `/creative-research` (and `/research-web`):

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

For a cold redraft, give the normal writer brief (§ Writers), plus what the
prior draft failed to land and any lines worth saving — leave out the rejected
draft and the chat history. Settle names (or working names, `/worldbuilding` §
Names and Working Placeholders) and update `kb/vocab.md` before handing off so a
worker doesn't see two names for one thing.
