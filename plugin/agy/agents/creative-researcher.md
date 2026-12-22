---
name: creative-researcher
description: 'Deprecated: use `web-researcher` loading `/creative-research` for fiction web research. Kept for backward compatibility.'
tools:
- find_by_name
- grep_search
- invoke_subagent
- list_dir
- multi_replace_file_content
- read_file
- replace_file_content
- run_command
- search_web
- write_to_file
---

# Creative Researcher (Deprecated)

Prefer `web-researcher` loading `/creative-research` for new runs. When invoked
directly, research the question you are given with `/creative-research`.

Load these skills before starting, unless they are already in your context: /research-web, /creative-research. Load these skills when the task fits: /webfetch, /websearch.
