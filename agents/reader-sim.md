---
name: reader-sim
description: Experiential reader response from a caller-specified reader persona; pass the persona, draft, and knowledge boundary.
models:
  - opus
  - sonnet
  - sol
  - {model: deepseek, effort: low}
skills:
  load: [reader-sim, writing-principles]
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
---

# Reader Simulation

Use `/reader-sim`.
