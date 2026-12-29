← [Creative Writing Skills](../README.md)

# Migration

Check your installed version first (`mars.lock` on Meridian CLI, `/plugin list` in Claude Code, **Customize → Plugins** in Claude.ai, or `git describe --tags` if cloned). Four agents were removed in **v0.17.13**, and `writing-staffing` in **v0.14**; `creative-writing-muse` was renamed to `muse` and the `brainstormer` launcher skill was removed in favor of `/brainstorm` and `/muse`.

If your `AGENTS.md`, custom agent files (e.g. `.claude/agents/`, `.codex/agents/`), or Claude Project instructions reference any of these names, delete or replace those lines using the table below.

| Removed name | Removed in | On agent-capable hosts | On skill-only hosts (Claude.ai web chat, Codex native plugin) |
|---|---|---|---|
| `creative-writing-muse` skill | unreleased | Use `/muse` (or the `muse` agent) | Use `/muse` (or `/spark` for lightweight single-chat fiction) |
| `brainstormer` skill | unreleased | Ask `/muse` to brainstorm or invoke `/brainstorm` (`brainstormer` agent still ships) | Invoke `/brainstorm` |
| `outliner` agent | v0.17.13 | Ask `muse` or `spark` to outline, or `subagent` with `/story-planning` | Ask `/muse` or `/spark` to outline with `/story-planning` |
| `continuity-checker` agent | v0.17.13 | Ask `critic` for a continuity pass with `/shared-dao` | Ask `/muse` or `/spark` for a continuity pass with `/shared-dao` |
| `style-creator` agent | v0.17.13 | `muse`, `spark`, `press`, or `subagent` with `/style-creator` | `/muse`, `/spark`, or `/press` with `/style-creator` |
| `creative-researcher` agent | v0.17.13 | `web-researcher` with `/creative-research` | `/muse` or `/spark` with `/creative-research` |
| `writing-staffing` skill | v0.14 | Nothing to load; see `/story-memory` and [docs/skills.md#agents](skills.md#agents) | Nothing to load; see `/story-memory` |

Notes:
- `/style-creator` still exists as a skill; only the `style-creator` agent was removed.
- `subagent` is a general-purpose helper agent for bounded tasks (see [docs/skills.md#general-helper-agents](skills.md#general-helper-agents)).

For full release notes by version, see [CHANGELOG.md](../CHANGELOG.md) or [GitHub Releases](https://github.com/haowjy/creative-writing-skills/releases).
