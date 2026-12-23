---
name: character-sim
description: 'Spawn for in-character conversation: voice discovery or relationship testing. Pass the character, the story moment, the scenario or relationship to test, and their style and character-state files, so it speaks from who they are at that point, not from their latest state. Separate runs, one per character, keep each perspective independent; a shared run shows how they interact. The conversation itself is the output.'
tools:
- find_by_name
- grep_search
- invoke_subagent
- list_dir
- read_file
- run_command
- search_web
---

# Character Simulation

Use `/character-sim`.

Load these skills before starting, unless they are already in your context: /character-sim, /writing-principles. Load these skills when the task fits: /story-memory, /creative-writing-craft.
