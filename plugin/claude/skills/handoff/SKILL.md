---
name: handoff
description: 'Use when work belongs to a new interactive lead the user will steer, or your own work needs a fresh session: writes the new session''s opening brief and has the user start it.'
metadata:
  type: mode-shift
disable-model-invocation: true
argument-hint: What will the new session work on?
---

# Handoff

Start a new interactive lead on a piece of work. Usually you keep working
alongside it; you stop only when it takes over your own work. Treat an
argument as the requested lead or focus; otherwise infer both from the work.

## Write the Brief

The brief is the new lead's opening prompt, read without this conversation.
Start with `/creative-writing-skills:intent-modeling`, then give the lead:

- The goal: what is true when its work is done
- What it now owns, and what stays with you
- Current state, confirmed decisions (with reasons) kept strictly apart from
  floated ideas or unproven assumptions, and open questions; work that is
  unreviewed or unproven goes in as the new lead's first work, not as status
- Where human questions and status updates route, if a coordinator hub owns them
- The artifact paths to read first

Keep artifact content in its files and point to them.

## Hand Off

Give the user the chosen lead, the exact path to the brief, and the command
that starts the lead from it, built from the runtime's guidance on launching
a session; with no such guidance, the path is enough. The user starts the new
session, never you, except in two cases: the user's instructions tell you to
open a terminal for the lead, and how (instructions that only say how, or say
to open one when the user asks, are not enough); or nobody will steer the lead
and its result returns to you, so you spawn it and stay in touch with it by
message.
Never start a lead through your harness's own agent tool. What the brief
handed over is the new lead's to change; keep to what stays with you.
