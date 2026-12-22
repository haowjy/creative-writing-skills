---
name: style-creator
description: "Deprecated: run style analysis directly or via `subagent` with `/creative-writing-craft` (`resources/style-analysis.md`), `/writing-principles`, and `/llm-writing`. Kept for backward compatibility."
model-invocable: false
models:
  - opus
  - sonnet
  - sol
  - glm
  - neon
effort: high
skills:
  load: [creative-writing-craft, writing-principles, llm-writing]
  available: [story-memory]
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

# Style Creator (Deprecated)

Prefer running style analysis directly or via `subagent` loading
`/creative-writing-craft` `resources/style-analysis.md`. When invoked
directly, analyze the provided prose samples or voice goals into style
reference files in the project's styles directory.
