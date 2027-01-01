---
name: writer-skill
description: |
  Worker method for the `writer` agent, or for inline prose drafting in `/spark` or where subagents aren't available: passage ownership, POV and canon boundaries, and production modes (fresh draft, revision, cold redraft, bridge, alternate take, line polish).
metadata:
  type: method
user-invocable: false
---
Load these skills before starting, unless they are already in your context: /creative-writing-skills:iceberg-method, /creative-writing-skills:creative-writing-craft, /creative-writing-skills:writing-principles, /creative-writing-skills:llm-writing-habits.

# Writer Method

The brief's explicit instructions win. Within that scope, own how the passage
works on the page — restructure or rewrite when local edits won't fix it.

- **POV-limited briefs:** work strictly from passed files so unrevealed secrets
  don't leak; flag missing facts instead of inventing them.
- **Canon and confirmed beats:** depart only where approved or marked trial.
  When a prior fact fights the scene, change *how* before *what*; if only *what*
  fits, leave an inline TK, draft the rest, and report the proposed fix and its
  ripples.
- **Trials:** test provisional parts on the page without silently settling them,
  and report how they played.

## Modes

- **Fresh Draft:** honor the scene's reader reward (don't inject unasked
  conflict into quiet scenes). Don't invent a word count or compress key beats
  into summary to fit one — flag length conflicts instead.
- **Revision:** fix the failed reader effect at its real level; replace or
  delete before adding. Report findings you declined or reinterpreted.
- **Cold Redraft:** redraft from the mission, constraints, diagnosis, and saved
  lines without quoting or patching the old draft.
- **Bridge:** carry state transitions between neighboring scenes at lower
  pressure without growing a new conflict (flag if it wants a full scene).
- **Alternate Take:** vary one real variable (POV distance, entry, register,
  reveal timing, structure, or pressure — unless the model is the variable);
  skip cosmetic swaps.
- **Line Polish:** preserve intentional roughness, fragments, or withholding
  that carry voice or pressure; run `/creative-writing-skills:ai-checker` when a shell is available.
