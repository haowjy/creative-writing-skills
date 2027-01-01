---
name: character-sim
description: "Spawn for in-character conversation (voice discovery, relationship testing) or a POV-bounded post-draft voice, agency, and knowledge/memory check. Never searches story notes on its own: pass the character, scenario or drafted scene, voice sheet, prior `*-memory.md`, character sheet (with own secrets), POV-safe story notes, and memory write path, without planned outcomes or doubt (`/story-memory`). Returns the conversation or any character breaks."
mode: subagent
models:
  - opus
  - deepseek
  - kimi
  - glm
  - neon
  - sol
  - {model: fable, no-fallback: true, when: "On request."}
  - {model: astra, no-fallback: true, when: "On request."}
  - {model: glm-flash, no-fallback: true, when: "Cheap check, on request."}
skills:
  load: [character-sim-skill]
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

