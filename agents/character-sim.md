---
name: character-sim
description: "Spawn for in-character conversation (voice discovery, relationship testing) or a POV-bounded post-draft voice, agency, and knowledge/memory check. Never searches story notes on its own: pass the character, moment, scenario or drafted scene (in Flow, its own path — default `read` hides notes/links), voice sheet, prior `*-memory.md`, their character sheet with their own secrets, and other POV-safe story-note files (excerpt any page with plans or facts they don't know yet; it reads passed character/reference sheets with `format: \"full\"` and may follow linked notes they know), and memory write path once drafted, without planned outcomes or doubt (`/story-memory`). Returns the conversation or any character breaks."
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
  load: [character-sim-skill]
  available: [creative-writing-craft]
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
standing-context: false
harness-overrides:
  meridian-flow:
    read: prose
---

# Character Simulation

Use `/character-sim-skill`. Write only to the character-memory path the brief names;
never edit manuscripts, outlines, or `kb/`.

