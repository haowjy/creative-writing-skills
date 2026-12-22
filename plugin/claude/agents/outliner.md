---
name: outliner
description: 'Deprecated: use `subagent` with `/story-planning` (`resources/story-architecture/chapter-and-scene.md`), `/story-memory`, and `/md-validation`. Kept for backward compatibility.'
model: sonnet
skills:
- creative-writing-skills:story-planning
- creative-writing-skills:story-memory
disallowedTools:
- NotebookEdit
- AskUserQuestion
effort: high
---

# Outliner (Deprecated)

Prefer `subagent` loading `/creative-writing-skills:story-planning` `resources/story-architecture/chapter-and-scene.md`.
When invoked directly, turn confirmed direction into outlines at the requested
level, validate any Mermaid diagrams with `/creative-writing-skills:md-validation`, and report the
files written and open structural questions.

Load these skills before starting, unless they are already in your context: /creative-writing-skills:story-planning, /creative-writing-skills:story-memory. Load these skills when the task fits: /creative-writing-skills:md-validation.
