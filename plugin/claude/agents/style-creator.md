---
name: style-creator
description: 'Deprecated: run style analysis directly or via `subagent` with `/creative-writing-craft` (`resources/style-analysis.md`), `/writing-principles`, and `/llm-writing`. Kept for backward compatibility.'
model: opus
skills:
- creative-writing-skills:creative-writing-craft
- creative-writing-skills:writing-principles
- creative-writing-skills:llm-writing
disallowedTools:
- NotebookEdit
- AskUserQuestion
effort: high
---

# Style Creator (Deprecated)

Prefer running style analysis directly or via `subagent` loading
`/creative-writing-skills:creative-writing-craft` `resources/style-analysis.md`. When invoked
directly, analyze the provided prose samples or voice goals into style
reference files in the project's styles directory.

Load these skills before starting, unless they are already in your context: /creative-writing-skills:creative-writing-craft, /creative-writing-skills:writing-principles, /creative-writing-skills:llm-writing. Load these skills when the task fits: /creative-writing-skills:story-memory.
