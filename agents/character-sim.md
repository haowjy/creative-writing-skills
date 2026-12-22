---
name: character-sim
description: "Spawn for in-character conversation: voice discovery or relationship testing. Pass the character, the story moment, the scenario or relationship to test, and their style and character-state files, so it speaks from who they are at that point, not from their latest state. Separate runs, one per character, keep each perspective independent; a shared run shows how they interact. The conversation itself is the output."
models:
  - opus
  - sonnet
  - sol
  - glm
  - neon
skills:
  load: [character-sim, writing-principles]
  available: [story-memory]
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

# Character Simulation

Use `/character-sim`.

