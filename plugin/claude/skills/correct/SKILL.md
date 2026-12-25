---
name: correct
description: 'Use when the human asks to diagnose why an agent misbehaved, followed bad instructions, or keeps making a mistake: traces the cause across setup (AGENTS.md, .context/, standing orders, config, code) and installed prompt packages, fixes or proposes the local edit, and drafts an upstream issue.'
metadata:
  type: mode-shift
argument-hint: The mistake, bad behavior, or session to diagnose
---

# Correct

The human saw an agent misbehave or follow bad instructions and wants the cause
found and fixed where it belongs. Diagnose from what the agent actually read
and did — never guess from the symptom alone.

## Find the Cause

Start from the correction, bad behavior, or session the human names. Read the
session where it happened: what the human asked, what instructions and skills
the agent had loaded, and what it did (`session-miner`, when available, locates
the passages; read them yourself). Check any rules or notes the agent wrote to
patch itself during that session — those often duplicate existing guidance or
encode a bad workaround. For a sweep, also check the project KB's
recurring-mistakes log if present (`/creative-writing-skills:knowledge-layers`
`resources/recurring-mistakes.md`) and recent sessions, reverts, or review
comments.

Judge each failure separately: a slip where clear, loaded guidance was ignored
is a bad run — say so and don't add a duplicate rule for it — while any genuine
gap or misleading instruction in the same session still gets its fix.

Search for every copy of a cause before fixing it: a stale rule copied across
`AGENTS.md` files or KB pages, a repeated pattern in sibling code, or the same
gap across related prompts. The cause is found when every copy is.

## Diagnose the Layer and Fix It There

If the human asked only why something happened, report the cause and the fix
you propose; apply edits when they asked for a fix. Standing orders are theirs
— propose the edit rather than changing them unasked.

Match the fix to where the fault actually sits:

- **Instruction files (`AGENTS.md`, `CLAUDE.md`, user/machine-level
  `AGENTS.md`, `.context/`, KB):** load `/creative-writing-skills:qi-layer` before editing `AGENTS.md`
  or `.context/`, and separate which kind of failure it is:
  - *Never loaded:* the file existed, but the harness never read it (for
    example, a `CLAUDE.md` shadowed `AGENTS.md`, or a nested `AGENTS.md` sat
    below where the harness auto-loads) — fix the loading layout or add an
    explicit pointer from the root before rewriting the rule.
  - *Wrong or stale rule:* contradicts how the project works (common in
    unreviewed auto-generated files) — correct or delete it, because agents
    follow instruction files over contradicting reality.
  - *Contradiction across files:* two docs, nested `AGENTS.md` files, or a doc
    and standing orders disagree — reconcile to one source of truth and link
    to it.
  - *Weak wording, bloat, or misplaced reference:* the rule was loaded, but
    failed because of conditional phrasing ("when appropriate"), a blind
    pointer that gives no reason or trigger, or heavy reference material (a
    style guide, schema, or procedure) and lint-checked rules crowding the
    root — state the rule flat, thin out low-value lines, or move heavy detail
    to its own file or `.context/` and point to it with when and why to open
    it; don't add emphasis.
  - *Missing rule:* nothing the agent read covered the choice — add the
    smallest concrete line where the agent reads as it makes that choice.

- **Local setup and local prompts** (standing orders, project or user agent
  config such as `mars.toml`, and project-owned skills or agents): edit the
  project's own source, never generated or synced target copies that the next
  sync overwrites.

- **Shared skill or agent from an installed package:** leave the installed copy
  alone (the next sync or plugin update overwrites it). If you are inside that
  package's own source checkout, edit the source for the owner to review.
  Otherwise, open `resources/installed-prompts.md` to trace the item's true
  source repository, show the lightest local customization that works now
  without forking the package, and draft a clean upstream issue.

- **Code or workspace that invites the mistake** (in code projects): make the
  wrong way stop working, strongest first — one owner per piece of state and
  one supported way per task (with the old way and dead examples deleted); then
  types; then a lint or check whose error names what to use instead, proven to
  fail on a real past mistake. Follow the project's normal code workflow.

A permission or hook that blocks an action is only for a destructive mistake
that has repeated, with the human's approval: it blocks legitimate work too.

## Report

For each issue found: the evidence (what the agent read and did), the cause and
which layer owns it, and the fix applied or proposed (for an installed package,
the source repo, the local customization, and the draft issue). Name any
incident judged a one-off bad run and why.
