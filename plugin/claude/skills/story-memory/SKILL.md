---
name: story-memory
description: |
  Fiction-specific rules for durable story memory: fact extraction, context scoping, reference writing, KB layout, and issue tracking. Load when preserving or retrieving story state, including when recording accepted prose and author rulings into a story KB.
metadata:
  type: reference
---

# Story Memory

Knowledge that must survive the current pass: canon facts, context handoffs,
vocab/reference material, project layout, and persistent issues.

These are fiction's KB rules, and they win over the general ones in
`/creative-writing-skills:knowledge-layers` and `/creative-writing-skills:kb-capture` where the two differ:

- Follow the project's own layout and conventions when it has them (check
  `AGENTS.md` and list the project before writing to find folders such as
  `kb/`, `bible/`, `codex/`, or `world/`); `resources/kb-layout.md` is a
  starting layout for projects that have none. When a project has no layout
  recorded yet (or folders move), save where chapters, story notes, and style
  files live in `AGENTS.md` so later sessions find them immediately.
- What happened earlier in the story is content, not stale history: a
  character entry grows chapter by chapter.
- **Character state** — what each character has lived through, their current
  circumstances, and what they know — is updated only from accepted chapters
  and author rulings, never from drafts.
- Only accepted prose and the author's rulings reach the KB; brainstorms,
  drafts, and trials stay in the work directory (`resources/kb-layout.md`).
- Update the KB at milestones (when a chapter finishes or canon settles) rather
  than rewriting canon mid-brainstorm.
- When a settled fact changes (a rename, a backstory revision), update the pages
  that state it or flag them to the author. When a fact changes over story time,
  record it as a change from that chapter on, keeping the earlier state.
- When new prose contradicts canon, keep the record and flag the conflict for
  the author; the author owns canon.
- **Scope briefs to the POV:** leave out-of-POV secrets and unlearned facts out
  of scene briefs passed to drafters so knowledge cannot leak by accident.
- The author's own edits to KB pages win.
- Without a filesystem, return KB updates as text for the author to save.

## Resources

Load the resource needed:

- `resources/story-context.md` — what context to pass into handoffs for writers, critics, brainstormers, and knowledge agents.
- `resources/fact-extraction.md` — extract durable facts from chapters: character state, timeline, reveals, terminology.
- `resources/story-reference-writing.md` — wiki pages, vocab, decisions, summaries, issue logs.
- `resources/kb-layout.md` — where kb pages and work artifacts live, what reaches the kb, and how pages are organized: layers, page conventions, vocab pages, create-versus-update.
- `resources/writing-issues.md` — persistent writing issue tracking across chapters.
