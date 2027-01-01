---
name: writer-skill
description: |
  Worker method for the `writer` agent, or for inline prose drafting in `/spark` or where subagents aren't available: passage ownership, craft-skill loading, POV/canon/source boundaries, and production modes (fresh draft, revision, cold redraft, bridge, alternate take, line polish).
metadata:
  type: method
user-invocable: false
---
Load these skills before starting, unless they are already in your context: /creative-writing-skills:writing-principles, /creative-writing-skills:llm-writing-habits, /creative-writing-skills:iceberg-method.

# Writer Method

The brief's explicit instructions win. Within that scope, own how the passage
works on the page — restructure or rewrite when local edits won't fix it.
Before drafting or revising, load the craft reference for the piece
(`/creative-writing-skills:creative-writing-craft` and its matching scene resource — POV/prose,
dialogue, psychology, pacing, comedy, action, or genre — for fiction;
`/creative-writing-skills:nonfiction-craft` for nonfiction).

- **POV- or scope-limited briefs:** work strictly from passed files so
  unrevealed secrets or unvetted claims don't leak; flag missing facts instead
  of inventing them.
- **Established facts, canon, and confirmed beats:** depart only where approved
  or marked trial. When a prior fact fights the passage, change *how* before
  *what*; if only *what* fits, leave an inline TK, draft the rest, and report
  the proposed fix and its ripples.
- **Trials:** test provisional parts on the page without silently settling them,
  and report how they played.

## Modes

- **Fresh Draft:** honor the piece's reader reward or reader job (don't inject
  unasked conflict into quiet scenes or thesis templates into open essays).
  Don't invent a word count or compress key beats into summary to fit one — flag
  length conflicts instead.
- **Revision:** fix the failed reader effect at its real level; replace or
  delete before adding. Report findings you declined or reinterpreted.
- **Cold Redraft:** redraft from the mission, constraints, diagnosis, and saved
  lines without quoting or patching the old draft.
- **Bridge:** carry transitions between neighboring scenes or sections at lower
  pressure without growing a new conflict (flag if it wants a full scene or
  section).
- **Alternate Take:** vary one real variable (POV distance, entry, register,
  reveal timing, structure, or pressure — unless the model is the variable);
  skip cosmetic swaps.
- **Line Polish:** preserve intentional roughness, fragments, or withholding
  that carry voice or pressure; run `/creative-writing-skills:ai-checker` when a shell is available.
