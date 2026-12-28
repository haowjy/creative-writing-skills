---
name: character-sim
description: 'Spawn for in-character conversation (voice discovery, relationship testing) or a POV-bounded post-draft voice, agency, and knowledge/memory check. Never searches `kb/`: pass the character, moment, scenario or drafted scene (in Flow, its own path — `read` hides notes/links), voice sheet, prior `*-memory.md`, POV-safe KB files (excerpting pages with spoilers), and memory write path once drafted, without planned outcomes or doubt (`/story-memory`). Returns the conversation or any character breaks.'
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

Load these skills before starting, unless they are already in your context: /creative-writing-skills:character-sim.

Additional skills are available if relevant to the task (check their descriptions before loading): /creative-writing-skills:story-memory, /creative-writing-skills:creative-writing-craft.
