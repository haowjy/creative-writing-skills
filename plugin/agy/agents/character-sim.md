---
name: character-sim
description: 'Spawn for in-character conversation (voice discovery, relationship testing) or a POV-bounded post-draft voice, agency, and knowledge/memory check. Never searches story notes on its own: pass the character, moment, scenario or drafted scene (in Flow, its own path — default `read` hides notes/links), voice sheet, prior `*-memory.md`, their character sheet with their own secrets, and other POV-safe story-note files (excerpt any page with plans or facts they don''t know yet; it reads passed character/reference sheets with `format: "full"` and may follow linked notes they know), and memory write path once drafted, without planned outcomes or doubt (`/story-memory`). Returns the conversation or any character breaks.'
tools:
- edit_file
- generate_image
- generate_music
- generate_speech
- read_file
- run_command
- run_workflow
- schedule
- update_steps
- write_file
---

# Character Simulation

Use `/character-sim-skill`. Write only to the character-memory path the brief names;
never edit manuscripts, outlines, or `kb/`.

Load these skills before starting, unless they are already in your context: /character-sim-skill.

Additional skills are available if relevant to the task (check their descriptions before loading): /creative-writing-craft.
