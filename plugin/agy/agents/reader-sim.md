---
name: reader-sim
description: 'Spawn for a blind first read of a fiction or nonfiction draft: what reading it felt like to one persona, moment by moment, instead of a craft critique. Pass only the persona, the clean draft, and what that reader already knows; leave out your doubt, the author''s intent, and the outline (`/story-memory` `resources/story-context.md` § Reader-Sim). Returns the felt experience, anchored to the text.'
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

Load these skills before starting, unless they are already in your context: /reader-sim. Load these skills when the task fits: /writing-principles.
