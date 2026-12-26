# Story Context

What to pass when you hand story work to another agent. Too little, and the
writer invents facts that contradict canon or the critic misses a continuity
break in a chapter it never saw. Too much, and secrets leak into the prose, a
blind reader learns the plan, and brainstorms settle into what already exists.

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
  POV-safe, or POV-safe excerpts when limited) with what happens, the beats to
  hit (marking which ones the author confirmed), and what the scene is for, such
  as pushing the plot or an easy evening with the cast. Give no word count
  unless the author asked for one: a writer told a length writes to the number,
  not the scene.
- **Effect and open calls:** what the prose should do to a reader, what to leave
  ambiguous, and which parts of the plan are still trials.
- **Inline comments and links:** follow `/creative-writing-skills:creative-writing-craft`
  `resources/prose-modes.md` and `resources/chapter-notes.md`. For a revision,
  pass the chapter with its comments, so the writer sees the reasons in
  them. When passing excerpts instead of full project files, list exact relative link targets for entities, notes, or safe outline beats,
  and tell a POV-limited writer (on drafts and revisions alike) not to open
  unpassed linked pages.
- **Style:** the project's style files; each says when it applies.
- **Character state** for whoever appears, plus each speaker's knowledge
  limits **copied from** the project's `common-knowledge.md` (`/creative-writing-skills:worldbuilding`)
  when the scene spans social tiers, regions, or insider knowledge. Don't pass
  the whole page to a POV-limited writer: its exception links can point to who
  is hiding what.
- **Continuity anchors:** the chapter or scene just before, plus the specific
  chapters that establish facts this scene uses. For a POV-limited writer, pass
  neighboring chapters as `prose` clean reads (`resources/chapter-notes.md`) so
  their inline comments cannot leak secrets.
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
to load `/creative-writing-skills:character-sim` or `/creative-writing-skills:worldbuilding`, whose lookup rules can send it
into files you left out on purpose.

Check what else the agent will see: inherited history, project instructions
that load by themselves (`AGENTS.md`), and memory. Moving to an empty working
folder does **not** stop most harnesses from injecting the project's
`AGENTS.md`, so keeping plot summaries, twists, and hidden facts out of
`AGENTS.md` is required for POV-isolated drafting — and for blind `reader-sim`
outside Meridian Flow (Meridian Flow skips auto-loaded `AGENTS.md` for
`reader-sim` and `character-sim`). Otherwise run the pass outside the project
or label the output **not POV-isolated** / **non-blind**. Other drafts can
simply be told where to look for background.

### Critics

A clean read of the draft (by name; `resources/chapter-notes.md`), or the
premise, outline, or beat sheet, plus what
this critic judges it against (all of it, unless the brief narrows the review to
one topic), a fresh path for its notes, and, for a chapter, the chapter's own
path in that draft for margin comments:

- **Scene brief or outline** (for prose drafts) and the **author's intent**, to
  check whether the work did what it set out to do. Say when a chapter is meant
  to be quiet, or the critic has to guess.
- **Style**, for voice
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
prose, voice, editorial review, developmental, or line edits; `/creative-writing-skills:rethink-spine` for a
whole-stack foundation teardown (pass the clean draft, kb, outlines, plans, and
the author's goal, with explicit license to challenge the premise and skip line
edits — leaving out your own diagnosis and leaned-toward directions);
`/creative-writing-skills:worldbuilding` when auditing world contracts, social/cultural priors, or
who-knows-what boundaries; `/creative-writing-skills:shared-dao` for continuity and editorial review; `/creative-writing-skills:ai-checker` for
cadence where there is a local shell. For continuity, say whether to check one
chapter against its neighbors or follow the kb's links across the project. Hide
authorship labels when asking a critic to compare takes.

### Reader-Sim

Pass three things: the artifact under test (the draft without its inline comments,
as `resources/chapter-notes.md` says for your app, or the bare premise, pitch, outline, or beat
sheet), the reader persona, and what this reader already knows (earlier
chapters or context). Match the persona to the project's intended audience(s) or
demographic(s); when the audience is multiple or broad, vary contrasting personas
across passes instead of averaging them. For an outline or beat sheet, pass a stripped copy
holding only what happens, in order — cut scene purpose, intended reader
questions, withheld facts, and confirmed/trial marks. Author intent, writer
rationales, chat history, margin comments, prior review scores, round numbers, or
verdicts stay out, and so does the doubt that made you run it — and when testing prose,
outlines and beat sheets stay out too: a reader told what to look for is no
longer blind. The value of the read is the gap between what you meant and what
a stranger found, and a reader who knows the plan closes that gap for you.
Check the doubt against its report yourself (load `/creative-writing-skills:story-review` for weighing
`reader-sim` signal). Outside Meridian Flow (where `reader-sim` skips
auto-loaded `AGENTS.md`), check what else it will see (including injected
`AGENTS.md`), as for writers above.

### Character-Sim

Pass the character, the story moment, their style and state files as of that
moment, any limits the author set on content or language, and the scenario or
pressure they face. Leave out the planned outcome
and your doubt about it: a sim told the character forgives him will forgive him.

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
