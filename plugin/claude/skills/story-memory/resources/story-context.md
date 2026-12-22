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

- **Scene brief or outline:** what happens, the beats to hit, and what the scene
  is for, such as pushing the plot or an easy evening with the cast. Give no word
  count unless the author asked for one: a writer told a length writes to the
  number, not the scene.
- **Style:** the project's style files; each says when it applies.
- **Character state** for whoever appears.
- **Continuity anchors:** the chapter or scene just before, plus the specific
  chapters that establish facts this scene uses.
- **Vocab:** the entries for invented terms, faction and magic names, titles, and
  relationship labels the scene uses. Pass them rather than sending the writer
  to `/creative-writing-skills:shared-dao`, whose lookups can reach terms the POV character hasn't
  learned.

**Limit the brief to what the POV character can know** when hidden facts could
steer the prose. A writer told a secret and told not to reveal it still writes
toward it, so leave out-of-POV secrets, unrevealed plans, and future twists out
of the brief and every attached file. Pass excerpts, not pointers to a full
outline or another character's page. Keep what the character can observe, even
when its cause is secret. Supply any missing fact the writer flags.

A writer limited this way works from the voice evidence you pass. Don't tell it
to load `/creative-writing-skills:character-sim`, whose lookup rules can send it into the character
files you left out on purpose.

Check what else the agent will see: inherited history, project instructions
that load by themselves (`AGENTS.md`), and memory. Use an isolated context when
those hold spoilers, or label the draft **not POV-isolated**. Other drafts can
simply be told where to look for background.

### Critics

The draft, plus what this critic's focus judges it against:

- **Scene brief or outline** and the **author's intent**, to check whether the
  draft did what it set out to do. Say when a chapter is meant to be quiet, or
  the critic has to guess.
- **Style**, for voice
- **Prior chapters**, for structure, pacing, character and continuity: a critic
  can't tell a rest from a stall without the chapters around it
- **Character state**, for character and continuity
- **Canon, timeline, and vocab pages** the draft touches, for continuity; a
  cross-project check can follow the kb's links itself
- **Known issues** and earlier critique, so it can tell recurring problems from
  new ones

### Reader-Sim

Pass three things: the clean draft with inline notes stripped, the reader
persona, and what this reader already knows (earlier chapters or context).
Outlines, beat sheets, author intent, and writer rationales stay out, and so
does the doubt that made you run it: a reader told what to look for is no
longer blind. The value of the read is the gap between what you meant and what
a stranger found, and a reader who knows the plan closes that gap for you.
Check the doubt against its report yourself (`/creative-writing-skills:story-review`
`resources/reader-sim-signal.md`).

Check what else it will see, as for writers. Run it in an isolated context when
that holds spoilers, or label the read **non-blind** and leave it out of
question comparisons.

### Brainstorming Passes

Constraints, not answers:

- **The question being explored**, scoped tightly
- **What limits the answer:** character state, timeline, prior decisions
- **What's been rejected**, so they don't propose it again
- **Existing vocab**, so they don't coin a second name for something

Leave out the full project history: workers who receive it tend to return
conservative ideas that fit neatly into existing patterns.

### Knowledge Maintenance

- **Fact extraction:** the accepted chapters, plus the canon, timeline, and
  vocab files to check for duplicates
- **KB restructuring:** the full kb directory, since rebuilding links needs all
  of it
- **Mining past sessions:** the prior run where your runtime can carry it, or
  the saved notes and transcripts, plus the kb paths where findings belong

## Between Passes

Carry forward what the last pass learned: the files it made, and the reasoning
behind them. A writer revising needs what the prior draft discovered.

Settle names before handing off. When the author chooses or corrects a term,
record the canonical name, its meaning, aliases still in use, and what it
doesn't cover; a worker with two names in front of it will use both.

## Raw Markdown on Disk

`resources/local-files.md` covers stripping inline comments before a review.
Hosts with a built-in clean reader, such as Meridian Flow, do it for you.

Sources for limiting POV knowledge and keeping readers blind:
`/creative-writing-skills:writing-principles` `resources/research.md`.
