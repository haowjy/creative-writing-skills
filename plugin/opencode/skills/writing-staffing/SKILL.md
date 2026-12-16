---
name: writing-staffing
description: |
  Load before you hand story work to another agent: which agent takes which lane, which skills to tell it to load, which files to pass, how to scale lanes, and which model to run them on.
metadata:
  type: reference
---

# Writing Staffing

Each agent loads its core skills itself. Your brief adds the rest: the lane,
the extra skills to tell it to load ("load `/creative-writing-skills:character-sim`"), the files to
pass, the reader effect to create, what to leave ambiguous or unresolved, and
which parts of the plan are confirmed versus trials.
The files each kind of work needs are in `/creative-writing-skills:story-memory`
`resources/story-context.md` § What Each Agent Needs.

## How Many

Scale the number of agents to the size and stakes of the work: a short
transition needs little; a pivotal chapter earns more lanes. Each extra agent
costs tokens and a handoff that drops detail, so spawn one when it buys
something: lanes that run in parallel, a fresh reader or critic who hasn't
seen the draft's making, or a voice that would blur in your own context.

## Model Selection

Match each lane's model to how hard and how important its work is, choosing
among the models its agent is configured with: the default for ordinary work,
a stronger one for a pivotal scene or a hard call. Lanes that look at different
angles, focus areas or characters are **parallel lanes**, and the different
prompts are what make them independent.

**Fan-out** is the exception: the same question and files sent to different
model families, for a high-stakes or disputed call where their different blind
spots are the point. A family is a provider: Opus, Sonnet and Fable are one family, so
two Anthropic models add no diversity. Where your runtime reaches another
provider, fan out across providers; in a single-provider runtime (such as
Claude Code on its own), run a second pass with a different framing or let the
author run the same brief in another model.

## Agent Catalogs

- `resources/producers.md`: `writer`, `brainstormer`, `outliner`,
  `character-sim`, and `kb-lead`. Open
  it before you spawn an agent that writes or gathers.
- `resources/reviewers.md`: `critic` lanes (a focus area or an edit level),
  `continuity-checker`, `reader-sim`, and how to scale coverage to stakes.
  Open it before staffing any critique.
