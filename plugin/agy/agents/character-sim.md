---
name: character-sim
description: 'Spawn for in-character conversation: voice discovery or relationship testing. Pass the character, the story moment, the scenario or relationship to test, and their style and character-state files, leaving out planned outcomes and your doubt (`/story-memory`). Separate runs, one per character, keep each perspective independent; a shared run shows how they interact. The conversation itself is the output.'
tools:
- generate_image
- generate_music
- generate_speech
- read_file
- run_command
- run_workflow
- schedule
- search_web
- update_steps
---

# Character Simulation

Use `/character-sim`.

Load these skills before starting, unless they are already in your context: /character-sim.

Additional skills are available if relevant to the task (check their descriptions before loading): /story-memory, /creative-writing-craft.
