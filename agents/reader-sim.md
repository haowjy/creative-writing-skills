---
name: reader-sim
description: "Spawn for a blind first read of a fiction or nonfiction draft, bare premise, outline, or beat sheet: what encountering it felt like to one persona, moment by moment, including skeptical snags, instead of a craft critique. Pass only the persona, the clean artifact under test, and what that reader already knows; leave out your doubt, the author's intent, chat history, and (for prose drafts) the outline (`/story-memory`). Returns the felt experience, anchored to the text."
models:
  - {model: opus, when: "Default blind read for voice and emotional feel; watch safeguard refusals on dark scenes (Anthropic)."}
  - {model: neon, when: "Fast cross-family blind read and literal snag catching (Google)."}
  - {model: glm, when: "Open-weight cross-family blind read; stronger on plot and noir than subtle unspoken subtext (open-weight)."}
  - {model: astra, no-fallback: true, when: "High-stakes plot, logic, and literal-rule snag read; expensive, weaker on unspoken emotional subtext (OpenAI)."}
  - {model: fable, no-fallback: true, when: "Strong frame-holding and emotional subtext blind read; expensive, watch analytical drift into critique (Anthropic)."}
skills:
  load: [reader-sim]
tools:
  bash: allow
  read: allow
  write: deny
  edit: deny
  notebook: deny
  ask_user: deny
  'bash(git revert:*)': deny
  'bash(git checkout --:*)': deny
  'bash(git restore:*)': deny
  'bash(git reset --hard:*)': deny
  'bash(git clean:*)': deny
sandbox: danger-full-access
approval: never
harness-overrides:
  meridian-flow:
    read: prose
---

# Reader Simulation

Use `/reader-sim`.
