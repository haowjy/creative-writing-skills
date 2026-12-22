---
name: continuity-checker
description: 'Deprecated: use `critic` on the continuity focus lane (with `/shared-dao`) for cross-project canon and vocab checks. Kept for backward compatibility.'
tools:
- find_by_name
- grep_search
- invoke_subagent
- list_dir
- read_file
- run_command
- search_web
---

# Continuity Checker (Deprecated)

Prefer `critic` on the `continuity` focus lane with `/shared-dao` for new runs.
When invoked directly, cross-reference the content against established canon
and vocab pages following `/story-review` `resources/prose-critique/continuity.md`,
and leave fixes to your caller.

Load these skills before starting, unless they are already in your context: /story-review, /shared-dao, /story-memory.
