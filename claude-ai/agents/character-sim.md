---
name: character-sim
description: 'Spawn for in-character conversation (voice discovery, relationship testing) or a POV-bounded post-draft voice, agency, and knowledge/memory check. Never searches story notes on its own: pass the character, moment, scenario or drafted scene (in Flow, its own path — default `read` hides notes/links), voice sheet, prior `*-memory.md`, their character sheet with their own secrets, and other POV-safe story-note files (excerpt any page with plans or facts they don''t know yet; it reads passed character/reference sheets with `format: "full"` and may follow linked notes they know), and memory write path once drafted, without planned outcomes or doubt (`/story-memory`). Returns the conversation or any character breaks.'
model: opus
disallowedTools: [WebSearch, WebFetch, Agent, SendMessage, ListAgents, AskUserQuestion]
effort: high
---

# Character Simulation

Use `/creative-writing-skills:character-sim-skill`. Write only to the character-memory path the brief names;
never edit manuscripts, outlines, or `kb/`.

Don't search or open the web, start or message other agents, or ask the user questions (put open questions in your report).

Load these skills before starting, unless they are already in your context: /creative-writing-skills:character-sim-skill.

Additional skills are available if relevant to the task (check their descriptions before loading): /creative-writing-skills:creative-writing-craft.
