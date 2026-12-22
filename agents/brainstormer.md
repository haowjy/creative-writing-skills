---
name: brainstormer
description: "Deprecated: use `subagent` with `/story-planning` (`resources/brainstorming.md`), `/story-memory`, and `/intent-modeling`. Kept for backward compatibility."
model-invocable: false
models:
  - opus
  - sonnet
  - sol
  - glm
  - neon
skills:
  load: [story-planning, story-memory, intent-modeling, llm-writing]
  available: [character-sim, worldbuilding]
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

# Brainstormer (Deprecated)

Prefer `subagent` loading `/story-planning` `resources/brainstorming.md`. When
invoked directly, generate distinct options and tradeoffs on the scoped
question or angle and leave convergence to the author.
