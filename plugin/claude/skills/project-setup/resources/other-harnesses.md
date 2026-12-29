# Other Harnesses (Codex, Cursor, OpenCode, Grok, Antigravity)

Use this walkthrough when onboarding a project on Codex, Cursor, OpenCode,
Grok, or Antigravity. All five have local filesystem access, so write
`AGENTS.md`, `kb/`, and `kb/styles/` directly to the project (and create a
`work/` or `scratch/` folder if the project doesn't already have one).

## Skill-Only Harnesses (Codex)

Skills load; agents do not.

- After settling `AGENTS.md`, `kb/`, and any initial `kb/styles/` files, direct
  the author to load `/creative-writing-skills:spark` (or `/creative-writing-skills:muse`) for fiction or `/creative-writing-skills:press` for
  non-fiction, working in one session.

## Agent-Capable Harnesses (Cursor, OpenCode, Grok, Antigravity)

Both agents and skills load.

- After settling `AGENTS.md`, `kb/`, and any initial `kb/styles/` files, direct
  the author to start `muse` (delegating fiction lead), `spark` (solo-drafting
  fiction), or `press` (non-fiction), for example with `agy --agent muse`
  in Antigravity, or by selecting the agent in Cursor, OpenCode, or Grok.
- Note for Antigravity: agent files run on the session's active model and
  effort rather than per-agent model lists.
