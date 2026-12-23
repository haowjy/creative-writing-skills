---
name: reader-sim
description: 'Spawn for a blind first read of a fiction or nonfiction draft, bare premise, outline, or beat sheet: what encountering it felt like to one persona, moment by moment, including skeptical snags, instead of a craft critique. Pass only the persona, the clean artifact under test, and what that reader already knows; leave out your doubt, the author''s intent, chat history, and (for prose drafts) the outline (`/story-memory`). Returns the felt experience, anchored to the text.'
tools:
- find_by_name
- grep_search
- invoke_subagent
- list_dir
- read_file
- run_command
- search_web
---

# Reader Simulation

Use `/reader-sim`.

Load these skills before starting, unless they are already in your context: /reader-sim.
