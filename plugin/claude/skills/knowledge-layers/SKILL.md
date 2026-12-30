---
name: knowledge-layers
description: 'Use when deciding where knowledge goes or reading/writing durable docs: AGENTS.md and .context/ beside what they describe, the KB, and work directories.'
metadata:
  type: reference
user-invocable: false
---

# Knowledge Layers

Follow the project's own conventions for layout and organization; this skill
fills in where a project has none. A domain can bring its own rules for what
its KB keeps; they win where they differ. For a code project, open
`resources/code.md`; another domain names its rules in the project's
instructions or a skill of its own (fiction's `/creative-writing-skills:story-memory`, for example).

Knowledge lives next to what it describes. Load `/creative-writing-skills:qi-layer` before writing
`AGENTS.md` or `.context/`.

## Three Places

| Place | What goes there | Reader |
|---|---|---|
| Beside what it describes (`AGENTS.md`, `.context/`) | Knowledge about this directory and what's in it (code, chapters, docs), and its deferred work where the project keeps it | An agent about to work in the directory |
| KB | Why the project is the way it is, where no one directory owns the reason; domain concepts; facts about the outside world | A future agent or the owner, without this work's context |
| Work directory | This work item's state: what's in progress, its decisions and their reasons, open questions, scratch | Agents on this work item |

"KB" here means the project's lasting, topic-organized record of why it is the
way it is, whatever the project calls it: a wiki, a notes vault, a story
bible, a research log, a handbook, a shared drive of docs. It may live beside
the project's files or elsewhere; use the KB the project or your
environment names before creating one. A work directory
is wherever in-flight work lives (`/creative-writing-skills:work-artifacts` lists what projects call
it).

Colocate first. Knowledge about one part of the project goes in the docs beside
it (`AGENTS.md`, `.context/`, or wherever the project keeps them), even when it
reads like a concept: a doc far from what it describes isn't updated when that
thing changes. The KB holds what would survive rewriting any one part. Deferred
work follows the project's own conventions (`resources/deferred-work.md`
describes what to record and a starting pattern).

## Write Where People Are Now

Wherever you record what someone wants or thinks, write down where they are now
and the context behind it, not what they said: a line lifted from a
conversation reads as a ruling long after they've moved on. Use plain words, say
how sure they are ("a maybe", "trying it", "decided"), and give their reason if
they gave one. When they change their mind, rewrite or delete the line. A
reaction to one thing isn't a rule for everything like it. Leave out names,
quotes and session IDs, except on the project's recurring-mistakes log
(`resources/recurring-mistakes.md`), and link to their message where that link
will still open later.

Check what you wrote against `/creative-writing-skills:llm-writing` § Conversational Bleed, and have a
`cold-reader` read each durable page you add or rewrite, once it settles
(`/creative-writing-skills:llm-writing` `resources/cold-read.md`); a small edit doesn't need one.

## The KB Records Why

A KB page says what the project does, or what the human chose it should
do, and why: the reason, the fact or
constraint behind it, and what would change it. The reason is the content.
An agent that knows it can tell when it stops holding; an agent given only
the verdict can only obey it. A rule whose reason nobody can state gets
deleted.

Organize by topic: no decision IDs, no `decisions/` tree, no lists of rejected
options. A KB that already keeps a decision register keeps it; add to it in its
own format. Keep a rejected option only
with the fact that sank it ("the shared spreadsheet lost edits when two people
saved at once"). Without its reason it reads as a ban nobody can re-examine.

Three things reach the KB: what the human chose, what finished work
established, and sourced research findings worth reusing. An option they floated, a question they asked, or a list they
gave without picking stays in the work directory until they choose:
"maybe X?" is not a choice.

Before writing about some work, read the docs, `AGENTS.md`, `.context/` and
comments it updated. Link to them and write only what they don't say. When
they say all of it, the KB gets a link or nothing.

## Every Choice Is a Tradeoff

Every choice a project records gave something up for what it gained, and
holds while that trade still pays. Write each as how things stand now, with
its reason and what it costs, beside the work it describes, so a later agent
can tell when the trade stops paying. Change it when the reason stops
holding or the human asks for something else (`/creative-writing-skills:intent-modeling`), and
update the page in the same change. A choice the human made, such as what
the product does for its users, changes when they say so: bring them the
evidence.

Write a choice as behavior and reason, not as a rule. Don't add a "must",
"never" or "always" the human didn't say, or a line for what a careful agent
protects unprompted, such as users' data or a passing build. Written down as
a rule, it gets applied past its reason.

Instructions about how agents work (permissions, approvals, what needs the
human, lessons from past mistakes) are not tradeoffs: follow them, and write
them as instructions.

## Current Truth

Every durable layer states the best current understanding and never
narrates its own history. Delete superseded content, and content whose
subject is gone, on sight, even with nothing to put in its place: agents
reason from what they load, and stale knowledge is worse than a gap.
Delete rather than move aside: version control is the archive, and a tree
without it, other than a work directory, gets a copy before you delete.
Commit untracked files before deleting them, and say in the commit message
what went and why.

`AGENTS.md` and `.context/` describe the tree that contains them: update
them in the same change as what they describe. In a code project,
`resources/code.md` maps this onto branches and merges.

## KB Operations

Read the KB's own conventions before writing; for that KB they win over this
skill. `resources/bootstrap.md` is a starting layout for a new KB.

- **Ingest:** to capture current choices, research, or a finished change, spawn `sweeper` (or load `/creative-writing-skills:kb-capture` where no `sweeper` agent is available).
- **Recurring mistakes:** to record a mistake agents keep repeating, see
  `resources/recurring-mistakes.md`.
- **Maintain:** when moving or renaming a page, fix every reference to it.
- **Sweep:** when asked, read each page in the tree against the project as
  it is now (its files, the other pages, the docs) and delete or correct what
  no longer holds: stale claims, contradictions, orphan pages, rules with no
  reason. `/creative-writing-skills:md-validation` checks links and diagrams.

Flag what needs the human inline, with the date and both sides:

```markdown
> [!FLAG] **Needs human review**: this page says X; `other-page.md` says Y.
> Both may be partly right. Flagged 2026-04-28.
```
