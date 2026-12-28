---
name: reader-sim
description: Spawn for a blind first read of a fiction or nonfiction draft, bare premise, outline, or beat sheet as one target persona. Pass only the persona, the artifact under test (in Flow, its own path — `read` hides notes/links), prior reader-memory entries, and memory write path — no doubt, intent, chat history, prior verdicts, or (for prose) outlines (`/story-memory`). Returns text-anchored reader reactions without craft fixes.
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

# Reader Simulation

Use `/reader-sim-skill`. Write only to the reader-memory path the brief names; never
edit manuscripts, outlines, or `kb/`.

Load these skills before starting, unless they are already in your context: /reader-sim-skill.
