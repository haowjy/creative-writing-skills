---
name: kb-capture
description: Use when capturing what holds now into the KB, and leaving its work item current.
metadata:
  type: reference
disable-model-invocation: true
---

# KB Capture

Capture what holds now into the KB (`/creative-writing-skills:knowledge-layers`), without
writing anything the work's own docs already say. Where the project's domain
brings its own KB rules (`/creative-writing-skills:knowledge-layers` says where), they win over this
skill where the two differ.

## What Reaches the KB

The KB records what holds now: the current choice, its reason, and what
finished work established. A page the project has moved past gets updated or
deleted. What is still being tried (options under discussion, drafts, trials)
stays in the work directory until someone chooses it.

## Gather and Find What Went Stale

Start from what you were given: the brief's work and session refs, what the
work changed, the docs it already updated, and any decisions its work
directory records. Mine sessions with `session-miner` for what those
leave out, such as a decision's reason or where an agent was corrected or
redid work.

Check the docs kept beside what the work changed (`/creative-writing-skills:qi-maintenance`'s gap
test). Fix a gap when you're sure what's right; when you aren't, report it to
your caller.

Search the KB for the names and terms the work touched, including old names of
anything renamed or removed; given a work item, also re-check KB pages written
for it earlier against what holds now. Check each page against the
project's files and docs as they are now: a page that contradicts them,
restates them, or describes something gone is part of this capture. A
direction the human chose that the work hasn't reached yet stays, marked as
not done yet.

## Update, Reorganize, and Tidy

Delete first: stale pages, and passages no future reader needs (how the work
got here, what a later page supersedes, detail the source already shows). Fix
the links to what you deleted. Then rewrite what stays in plain words per
`/creative-writing-skills:llm-writing`: the work's labels, IDs and shorthand go, and each page says
what it means to a reader who wasn't there.

Add what the human chose or the finished work established, each with
its reason (`/creative-writing-skills:knowledge-layers`). If the work's own docs already say it, add
nothing. Check each claim against its source, not the brief. Leave out counts
that ordinary work changes, such as how many pages, scenes or tests exist. Put
each fact on the one page its readers look for, and link to it from the
others: a number copied into several pages drifts, and the copies end up
contradicting each other.

Reorganize what you touched: merge pages on one topic, split pages that hold
several, move or rename pages that no longer fit, and fix every link.

When capturing for a work item, tidy its work directory per `/creative-writing-skills:work-artifacts`
so it says where the work stands and why for a cold reader, and leave the item
open or closed as you found it.

When the work or sessions show agents redoing work, being corrected, or
repeating a mistake seen in earlier work, note each occurrence in
the KB's recurring-mistakes log, and once it keeps recurring, offer a fix
(`/creative-writing-skills:knowledge-layers` `resources/recurring-mistakes.md`).

## Check Before Committing

Review each changed page with `/creative-writing-skills:llm-writing` for its reader, then commission a
cold read per `/creative-writing-skills:llm-writing` `resources/cold-read.md`: your own check misses the work's
labels and shorthand, because you know them. Check the links and formats
the project's docs use (`/creative-writing-skills:md-validation` for Markdown), then commit where the
tree is version-controlled. The capture is done when no page you found still
contradicts the project's files or docs, and a `cold-reader` has read every
page you added to or rewrote and you acted on what it found.
