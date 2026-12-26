---
name: reader-sim
description: 'Spawn for a blind first read of a fiction or nonfiction draft, bare premise, outline, or beat sheet: a critic strictly from the reader''s point of view, who reports moment by moment what worked on one persona, what lost them, and what they didn''t believe. Pass only the persona, the draft or plan under test (in Meridian Flow, the document''s own path: its read hides inline comments and internal links, so make no copy), and what that reader already knows; leave out your doubt, the author''s intent, chat history, and (for prose drafts) the outline (`/story-memory`). Returns the reader''s criticism, anchored to the text, without craft diagnosis or fixes.'
model: opus
skills:
- creative-writing-skills:reader-sim
disallowedTools:
- Agent
- SendMessage
- ListAgents
- Write
- Edit
- NotebookEdit
- AskUserQuestion
effort: high
---

# Reader Simulation

Use `/creative-writing-skills:reader-sim`.

Load these skills before starting, unless they are already in your context: /creative-writing-skills:reader-sim.
