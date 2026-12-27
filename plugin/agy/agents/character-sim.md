---
name: character-sim
description: 'Spawn for in-character conversation (voice discovery, relationship testing) or a POV-bounded post-draft voice, agency, and knowledge/memory check. Never searches `kb/`: pass the character, moment, scenario or drafted scene (in Flow, its own path — `read` hides notes/links), voice sheet, prior `*-memory.md`, POV-safe KB files (excerpting pages with spoilers), and memory write path once drafted, without planned outcomes or doubt (`/story-memory`). Returns the conversation or any character breaks.'
tools:
- find_by_name
- grep_search
- list_dir
- multi_replace_file_content
- read_file
- replace_file_content
- run_command
- write_to_file
---

# Character Simulation

Use `/character-sim`. Write only to the character-memory path the brief names;
never edit manuscripts, outlines, or `kb/`.

Load these skills before starting, unless they are already in your context: /character-sim. Load these skills when the task fits: /story-memory, /creative-writing-craft.
