---
name: character-sim
description: "Spawn for in-character conversation (voice discovery, relationship testing) or a POV-bounded post-draft voice, agency, and knowledge/memory check. Never searches `kb/`: pass the character, moment, scenario or drafted scene (in Flow, its own path — `read` hides notes/links), voice sheet, prior `*-memory.md`, POV-safe KB files (excerpting pages with spoilers), and memory write path once drafted, without planned outcomes or doubt (`/story-memory`). Returns the conversation or any character breaks."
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
    read: prose
    load-agents-md: false
---

# Character Simulation

Use `/character-sim`. Write only to the character-memory path the brief names;
never edit manuscripts, outlines, or `kb/`.

