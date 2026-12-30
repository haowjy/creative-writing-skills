---
name: kb-capture
description: Use when capturing what holds now into the KB, and leaving its work item current.
metadata:
  type: reference
user-invocable: false
---

# KB Capture

Capture what holds now into the KB (`/creative-writing-skills:knowledge-layers`), without
writing anything the work's own docs already say. Where the project's domain
brings its own KB rules (`/creative-writing-skills:knowledge-layers` says where), they win over this
skill where the two differ.

## What Reaches the KB

The KB records what holds now: the current choice, its reason, what finished
work established, and research findings worth reusing, even when the choice
they inform is still open. A page the project has moved past gets updated or
deleted. What is still being tried (options under discussion, drafts, trials)
stays in the work directory until someone chooses it.

## Gather and Find What Went Stale

Start from what you were given: the brief's work and session refs, what the
work changed, the docs it already updated, and any decisions, research notes,
or saved primary `sources/` its work directory holds. Mine the sessions (with
`session-miner` when there are several or long ones) for what those leave out,
such as a decision's reason or where an agent was corrected or redid work.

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

Add what the human chose, what finished work established, and reusable research
findings, each with its reason or evidence (`/creative-writing-skills:knowledge-layers`). Move research
notes from the work directory into the project's or shared research tree, with
their saved `sources/`, following that tree's rules. Don't copy them. Where the
tree links to sources instead of storing them, link to the original URL. Keep
every source URL and read-depth label (`snippet`, `abstract`, `full`,
`blocked`). Clear settled open questions and stale `[!FLAG]` banners once the
code or later choices answered them. If the work's own docs already say it, add
nothing. When a claim in the brief contradicts existing docs or looks unclear,
verify it against its source instead of guessing or trusting the brief. Leave
out counts that ordinary work changes, such as how many pages, scenes or tests
exist. Put each fact on the one page its readers look for, and link to it from
the others.

Reorganize what you touched for agent retrieval: future agents are the primary
readers, and every page they open spends context while every link hop spends a
turn. Balance those two costs:

- **Page size (words):** split a page when an agent looking for one topic has to
  load unrelated material, and merge fragmented pages on one topic that always
  get read together.
- **Hop depth vs. flatness (total path cost):** aim to put the topics agents
  look up most within two hops of the entry page (`AGENTS.md` or root
  `index.md`), and flatten pure-routing index layers that only point to another
  index. Treat crowded directories and heavy indexes as prompts to inspect
  retrieval: group distinct topics into subfolders when doing so cuts unrelated
  scanning or total words loaded enough to justify another hop (archival or
  dated reading trees can sit deeper when grouping shrinks the path), and keep
  cohesive folders together. Don't lengthen an auto-loaded `AGENTS.md` just to
  save a hop (`/creative-writing-skills:qi-layer`). Fix every link when you move or rename a page.

Run `kb_metrics.py` when surveying, sweeping, adding pages to a growing folder
or index, and before and after restructuring to inspect page sizes, crowded flat
directories, heavy hubs, heaviest path-word chains, deep hops, and unreachable
pages:

```bash
python3 <skill-folder>/scripts/kb_metrics.py <tree>
python3 <skill-folder>/scripts/kb_metrics.py <tree> --topic <name>
```

(`--topic` traces fewest-hops and lightest-word paths to files whose path
contains `<name>`; pass `--exclude <dir-or-glob>` to omit source archives.) On
hosts without a shell, check page sizes and shortest link paths from the entry
file directly.

When capturing for a work item, tidy its work directory per `/creative-writing-skills:work-artifacts`
so it says where the work stands and why for a cold reader, and leave the item
open or closed as you found it. After filing its research and `sources/`,
delete superseded notes, probe dumps, raw traces, and media already uploaded
or replaced. First record any finding only that file holds. Keep files that a
running agent, an open PR, or a remaining note still uses, and any you can't
place; list those in your report. When the work is finished or its PR is ready, check the scratch folders its
agents used too (named in the brief or their reports) and save anything worth
keeping where `/creative-writing-skills:work-artifacts` says it belongs; report which you checked, or
that you couldn't find any. Delete nothing outside the work directory
except stale docs. Never delete source code, build directories, dev stacks,
clones, or worktrees, wherever they are; report orphaned ones.

When the work or sessions show agents redoing work, being corrected, or
repeating a mistake seen in earlier work, note each occurrence in
the KB's recurring-mistakes log, and once it keeps recurring, offer a fix
(`/creative-writing-skills:knowledge-layers` `resources/recurring-mistakes.md`).

## Check Before Committing

Review each changed page with `/creative-writing-skills:llm-writing` for its reader—stripping work-dir
paths, spawn IDs, PR/phase shorthand, and child-spawn session links from
ordinary KB prose while keeping session provenance in the recurring-mistakes log
(`/creative-writing-skills:knowledge-layers` `resources/recurring-mistakes.md`)—then commission a cold
read for new or rewritten durable prose per `/creative-writing-skills:llm-writing`
`resources/cold-read.md`. Check the links and formats the project's docs use
(`/creative-writing-skills:md-validation` for Markdown), then commit where the tree is
version-controlled. The capture is done when no page you found still
contradicts the project's files or docs, and a `cold-reader` has read every new
or rewritten durable page and you acted on what it found.
