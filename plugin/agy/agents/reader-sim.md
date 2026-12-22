---
name: reader-sim
description: 'Spawn for a blind first read of a fiction or nonfiction draft: what reading it felt like to one reader persona, moment by moment, instead of a craft critique. Pass only the persona, the clean draft with drafting notes stripped, and what that reader already knows. Leave out your doubt, the author''s intent, and the outline, because anything more tells it what you meant; check your doubt against its report yourself. `/story-memory` `resources/story-context.md` § Reader-Sim has the full rule. For a second opinion the author asks for, use another provider''s model where one is available, since models from one provider share blind spots; otherwise vary the focus or the persona. Returns the felt experience anchored to the text, with curiosity hooks and skeptical snags kept apart.'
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
