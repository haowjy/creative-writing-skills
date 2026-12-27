---
name: character-sim
description: "Spawn for in-character conversation (voice discovery or relationship testing) or a POV-bounded post-draft check on voice and agency. Because it never searches `kb/`, pass the character, moment, scenario or drafted scenes (in Meridian Flow, the document's own path: its read hides inline comments and internal links, so make no copy), voice sheet, prior `*-memory.md` entries, and POV-safe KB files for character state, relationships, world, and vocab — excerpting only pages with secrets or later-chapter facts — plus a target memory write path once drafted, leaving out planned outcomes and your doubt (`/story-memory`). Separate runs keep each perspective independent; a shared run shows how they interact. Returns the in-character conversation or, on a drafted scene, any voice, agency, or knowledge/memory breaks."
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

