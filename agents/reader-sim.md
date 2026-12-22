---
name: reader-sim
description: "Spawn for a blind first read of a fiction or nonfiction draft: what reading it felt like to one persona, moment by moment, instead of a craft critique. Pass only the persona, the clean draft, and what that reader already knows; leave out your doubt, the author's intent, and the outline (`/story-memory` `resources/story-context.md` § Reader-Sim). Returns the felt experience, anchored to the text."
models:
  - {model: opus, when: "Default high-judgment blind read (Anthropic)."}
  - {model: sonnet, when: "Routine blind read (Anthropic)."}
  - {model: sol, when: "Cross-family blind read (OpenAI)."}
  - {model: glm, when: "Cross-family blind read (open-weight)."}
  - {model: neon, when: "Cross-family blind read and literal snag catching (Google)."}
skills:
  load: [reader-sim]
  available: [writing-principles]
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
