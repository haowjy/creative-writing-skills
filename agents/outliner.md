---
name: outliner
description: "Deprecated: use `subagent` with `/story-planning` (`resources/story-architecture/chapter-and-scene.md`), `/story-memory`, and `/md-validation`. Kept for backward compatibility."
model-invocable: false
models:
  - sonnet
  - opus
  - terra
  - glm
  - neon
skills:
  load: [story-planning, story-memory]
  available: [md-validation]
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

# Outliner (Deprecated)

Prefer `subagent` loading `/story-planning` `resources/story-architecture/chapter-and-scene.md`.
When invoked directly, turn confirmed direction into outlines at the requested
level, validate any Mermaid diagrams with `/md-validation`, and report the
files written and open structural questions.
