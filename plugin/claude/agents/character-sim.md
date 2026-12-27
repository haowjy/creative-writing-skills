---
name: character-sim
description: 'Spawn for in-character conversation: voice discovery or relationship testing. Pass the character, the story moment, the scenario or relationship to test, their style file, a POV-safe character-state excerpt plus any character-memory entries up to that moment, and the path to write this chapter''s entry once drafted, leaving out planned outcomes and your doubt (`/story-memory`). Separate runs, one per character, keep each perspective independent; a shared run shows how they interact. The conversation itself is the output.'
model: opus
skills:
- creative-writing-skills:character-sim
disallowedTools:
- WebSearch
- WebFetch
- Agent
- SendMessage
- ListAgents
- AskUserQuestion
effort: high
---

# Character Simulation

Use `/creative-writing-skills:character-sim`. Write only to the character-memory path the brief names;
never edit manuscripts, outlines, or `kb/`.

Load these skills before starting, unless they are already in your context: /creative-writing-skills:character-sim. Load these skills when the task fits: /creative-writing-skills:story-memory, /creative-writing-skills:creative-writing-craft.
