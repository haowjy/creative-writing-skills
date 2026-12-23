---
name: character-sim
description: 'Spawn for in-character conversation: voice discovery or relationship testing. Pass the character, the story moment, the scenario or relationship to test, and their style and character-state files, so it speaks from who they are at that point, not from their latest state. Separate runs, one per character, keep each perspective independent; a shared run shows how they interact. The conversation itself is the output.'
model: opus
skills:
- creative-writing-skills:character-sim
- creative-writing-skills:writing-principles
disallowedTools:
- Write
- Edit
- NotebookEdit
- AskUserQuestion
effort: high
---

# Character Simulation

Use `/creative-writing-skills:character-sim`.

Load these skills before starting, unless they are already in your context: /creative-writing-skills:character-sim, /creative-writing-skills:writing-principles. Load these skills when the task fits: /creative-writing-skills:story-memory, /creative-writing-skills:creative-writing-craft.
