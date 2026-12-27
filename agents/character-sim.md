---
name: character-sim
description: "Spawn for in-character conversation: voice discovery or relationship testing. Pass the character, the story moment, the scenario or relationship to test, their style file, a POV-safe character-state excerpt plus any character-memory entries up to that moment, and the path to write this chapter's entry once drafted, leaving out planned outcomes and your doubt (`/story-memory`). Separate runs, one per character, keep each perspective independent; a shared run shows how they interact. The conversation itself is the output."
models:
  - opus
  - deepseek
  - {model: kimi, when: "Emotional scenes."}
  - {model: glm, when: "Noir, and dark scenes opus may refuse."}
  - neon
  - {model: sol, when: "Several characters at once."}
  - {model: fable, no-fallback: true, when: "Dark, horror and high-pressure scenes."}
  - {model: astra, no-fallback: true, when: "Cold, calculating antagonists; high cost."}
  - {model: glm-flash, no-fallback: true, when: "A cheap check of one strict voice."}
skills:
  load: [character-sim]
  available: [story-memory, creative-writing-craft]
tools:
  bash: allow
  read: allow
  write: allow
  edit: allow
  web: deny
  agent: deny
  ask_user: deny
  'bash(git revert:*)': deny
  'bash(git checkout --:*)': deny
  'bash(git restore:*)': deny
  'bash(git reset --hard:*)': deny
  'bash(git clean:*)': deny
network: deny
sandbox: workspace-write
harness-overrides:
  meridian-flow:
    load-agents-md: false
---

# Character Simulation

Use `/character-sim`. Write only to the character-memory path the brief names;
never edit manuscripts, outlines, or `kb/`.

