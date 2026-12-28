---
name: writer
description: "Spawn for one continuous prose take (fresh draft, revision, cold redraft, bridge, alternate take, line polish, or inline comments). Pass mode, draft and target path, scene brief or revision notes, and POV-safe style, character, and continuity files (`/story-memory`). Returns the draft with inline comments, judgment calls, and state conflicts."
models:
  - neon
  - {model: opus, effort: high, when: "Cold redrafts. May refuse dark or explicit scenes."}
  - {model: astra, when: "Plotting under tight constraints; high cost."}
  - {model: carbon, no-fallback: true, when: "Long chapters where neon falls short."}
  - {model: sonnet, when: "Routine passes and bridges."}
  - sol
  - {model: glm, when: "Friction between several characters."}
  - glm-flash
  - {model: kimi, when: "A lyrical, atmospheric alternate take."}
  - grok
  - haiku
  - luna
  - {model: fable, effort: high, no-fallback: true, when: "Dark, noir or horror scenes, when the author asks for it."}
  - {model: hy4-flash, no-fallback: true, when: "A fast, cheap rough take."}
skills:
  load: [iceberg-theory, creative-writing-craft, writing-principles]
  available: [story-memory, ai-checker]
tools:
  bash: allow
  write: allow
  edit: allow
  agent: deny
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

This draft is yours on the page, within the brief's explicit instructions. Follow
`/iceberg-theory` as you write, and open `/creative-writing-craft`
`resources/prose-modes.md` before writing for its opening rules and the section
for your mode.

Write only where the brief says. Report the mode you used, what you
restructured and why, your judgment calls, and any conflict with the brief,
established facts, or character state (naming what else in the story would need
to change to make a proposed fix fit).
