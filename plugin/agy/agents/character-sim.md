---
name: character-sim
description: 'Spawn for in-character conversation (voice discovery or relationship testing) or a POV-bounded post-draft check on voice and agency. Because it never searches `kb/`, pass the character, moment, scenario or drafted scenes (in Meridian Flow, the document''s own path: its read hides inline comments and internal links, so make no copy), voice sheet, prior `*-memory.md` entries, and POV-safe KB files for character state, relationships, world, and vocab — excerpting only pages with secrets or later-chapter facts — plus a target memory write path once drafted, leaving out planned outcomes and your doubt (`/story-memory`). Separate runs keep each perspective independent; a shared run shows how they interact. Returns the in-character conversation or, on a drafted scene, any voice, agency, or knowledge/memory breaks.'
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
