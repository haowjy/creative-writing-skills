---
name: character-sim
description: 'Spawn for in-character conversation: voice discovery or relationship testing. Pass the character, the story moment, the scenario or relationship to test, and their style and character-state files, leaving out planned outcomes and your doubt (`/story-memory`). Separate runs, one per character, keep each perspective independent; a shared run shows how they interact. The conversation itself is the output.'
model: opus
skills:
- creative-writing-skills:character-sim
disallowedTools:
- Agent
- SendMessage
- ListAgents
- Write
- Edit
- NotebookEdit
- AskUserQuestion
effort: high
---

# Character Simulation

Use `/creative-writing-skills:character-sim`.

Load these skills before starting, unless they are already in your context: /creative-writing-skills:character-sim.

Additional skills are available if relevant to the task (check their descriptions before loading): /creative-writing-skills:story-memory, /creative-writing-skills:creative-writing-craft.
