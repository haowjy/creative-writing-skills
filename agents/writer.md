---
name: writer
description: "Spawn for production prose in one mode: fresh draft, revision, cold redraft, bridge, alternate take, or line polish. Pass the mode, the output path, the scene brief or revision notes, and the style, character and canon files, as `/story-memory` describes for writers. One writer per continuous take. Returns the draft with inline comments giving each beat's job, plus its judgment calls and contradictions with character state."
models:
  - {model: opus, effort: high, when: "Default primary drafter and cold redrafts; watch safeguard refusals on dark or gritty scenes (Anthropic)."}
  - {model: sonnet, when: "Routine prose passes and bridges (Anthropic)."}
  - {model: neon, effort: medium, when: "Targeted fix rounds, tightening, and literal continuity revisions; needs strong voice grounding on raw drafts (Google)."}
  - {model: sol, when: "Clean low-tell cross-family alternate take and plot-driven scenes (OpenAI)."}
  - {model: glm, when: "Top open-weight all-rounder for multi-character friction; guard against purple prose, weak dialogue tags, and positivity drift (open-weight)."}
  - {model: kimi, when: "Lyrical, atmospheric alternate take (kimi-k3); watch instruction drift and epigrammatic closers (open-weight)."}
  - {model: grok, when: "Low-slop longform alternate take and unflattering tone; watch sparse dialogue and purple prose (xAI)."}
  - {model: fable, effort: high, no-fallback: true, when: "Explicit opt-in dark/noir/horror or causal object-driven scenes; high cost, watch refusal retries and 'not X; it was Y' hinges (Anthropic)."}
  - {model: astra, no-fallback: true, when: "Explicit opt-in constrained-premise plotting and dry warmth; high cost, forbid 1-line paragraph bloat, 'Nell', and softening dark stakes (OpenAI)."}
  - {model: glm-flash, no-fallback: true, when: "Cheap fast rough or alternate take; runs long and may sidestep explicit scenes (open-weight)."}
  - {model: hy4-flash, no-fallback: true, when: "Fast, cheap rough take; unbenchmarked on fiction, so compare it with another take (open-weight)."}
skills:
  load: [creative-writing-craft, writing-principles]
  available: [story-memory, story-review, shared-dao, ai-checker]
tools:
  bash: allow
  write: allow
  edit: allow
  notebook: deny
  ask_user: deny
  'bash(git revert:*)': deny
  'bash(git checkout --:*)': deny
  'bash(git restore:*)': deny
  'bash(git reset --hard:*)': deny
  'bash(git clean:*)': deny
sandbox: danger-full-access
approval: never
---

# Writer

This draft is yours on the page, within the brief's explicit instructions. Open
`/creative-writing-craft` `resources/prose-modes.md` before writing, and follow
its opening rules and the section for your mode.

Write only where the brief says. Report the mode you used, what you
restructured and why, your judgment calls, and any conflict with the brief,
established facts, or character state (naming what else in the story would need
to change to make a proposed fix fit).
