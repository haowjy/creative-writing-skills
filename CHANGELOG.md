# Changelog

## [Unreleased]

## [0.21.8] - 2027-01-01

### Added

- `nonfiction-craft` (`type: reference`) holding the five nonfiction craft levers, form-specific failure modes, anti-invention rule, and `resources/sources.md` for shared use across `press`, `writer`, `critic`, and `writing-loop`. ([#49](https://github.com/haowjy/creative-writing-skills/pull/49))

### Changed

- `writer` and `writer-skill` are now medium-neutral (`writing-principles`, `llm-writing-habits`, `iceberg-method` loaded; `creative-writing-craft`, `nonfiction-craft`, `ai-checker` available), and `critic`/`story-review`, `press`, and `writing-loop` wire nonfiction craft and critique end-to-end. ([#49](https://github.com/haowjy/creative-writing-skills/pull/49))
- Moved nonfiction AI tells from `press/resources/craft-and-forms.md` into `llm-writing-habits/resources/nonfiction-ai-tells.md` and replaced both `press/resources/` files with relative package symlinks. ([#49](https://github.com/haowjy/creative-writing-skills/pull/49))

### Fixed

- Closed multi-agent boundary seams across `writer-skill` (removed `story-memory`), `press` (scoped `/llm-writing` with `intent-modeling`), `story-workflow`/`spark`, `character-sim` (`mode: subagent`), `brainstormer`, and skills-only `/writing-loop`/`/arc-loop`. ([#49](https://github.com/haowjy/creative-writing-skills/pull/49))

### Removed

- `skills/press/resources/craft-and-forms.md` (split between `nonfiction-craft` and `llm-writing-habits/resources/nonfiction-ai-tells.md`). ([#49](https://github.com/haowjy/creative-writing-skills/pull/49))

## [0.21.7] - 2027-01-01

### Added

- `writer-skill` (`type: method`) worker skill loaded by `writer` (and available via `story-workflow` and `writing-loop`), replacing `creative-writing-craft/resources/prose-modes.md` with concise passage ownership, POV/canon boundaries, and 6 production modes. ([#47](https://github.com/haowjy/creative-writing-skills/pull/47))
- `llm-writing-habits` (`type: method`) holding current-LLM failure habits and `resources/ai-tells.md`, leaving `writing-principles` (`type: principle`) strictly first-principles of reader trust, economy, and style fit. ([#47](https://github.com/haowjy/creative-writing-skills/pull/47))
- 9 concise formalist craft cues across `creative-writing-craft` (`dominant`/`foregrounding`, `ostranenie`, `skaz`, unreliable framing, `double-voiced` speech) and `story-planning` (`curiosity`, `boundary-crossing`, `retardation`/`ellipsis`/`iterative`, `motivation` vs. `laying bare`). ([#47](https://github.com/haowjy/creative-writing-skills/pull/47))

### Changed

- renamed and slimmed `iceberg-theory` to `iceberg-method` (`type: method`), adding the bounded comment-first recursive loop and clarifying that public docs keep inline comments while drafting and strip them with `clean_read.py` before shipping. ([#47](https://github.com/haowjy/creative-writing-skills/pull/47))
- tagged active workflows and LLM-adherence scaffolds as `metadata.type: method` so `reference` holds passive craft/tool lookup only, symlinked shared same-package resources for 1-hop access, and trimmed Turn-1 bloat across the core skills. ([#47](https://github.com/haowjy/creative-writing-skills/pull/47))

## [0.21.6] - 2026-12-31

### Changed

- The plugin bundles meridian-base-models 0.1.4, up from 0.1.2.

## [0.21.5] - 2026-12-30

### Changed

- moved `draft-separately` from always-loaded to `available` on `muse`, `spark`, `press`, `writing-loop`, and `arc-loop`, narrowed it to risky, uncertain, or competing changes, and kept research, notes, and decided canon straight in. ([#46](https://github.com/haowjy/creative-writing-skills/pull/46))

## [0.21.4] - 2026-12-30

### Changed

- `critic` defaults back to `opus` (`opus` → `astra` → `neon`), and speculative per-model `when:` notes and `Habits to Brief Around` quirks are removed until real runs establish model rankings. ([#44](https://github.com/haowjy/creative-writing-skills/pull/44))
- trimmed over-prescribed post-deletion guardrails, duplicated POV-isolation rules, and repeated layout/outlining instructions across `iceberg-theory`, `story-memory`, `story-workflow`, `story-planning`, and `story-review`. ([#44](https://github.com/haowjy/creative-writing-skills/pull/44))

## [0.21.3] - 2026-12-30

### Changed

- The plugin bundles [meridian-base 0.36.1](https://github.com/haowjy/meridian-base/blob/v0.36.1/CHANGELOG.md), up from 0.36.0.

## [0.21.2] - 2026-12-30

### Added

- copy-paste `mars.toml` presets in `README.md` and `docs/install.md` for lower-cost (`sonnet`, `helium`, `sol`, `hy4-flash`) and free-tier (OpenCode/Pi `-free`) model setups. ([#42](https://github.com/haowjy/creative-writing-skills/pull/42))

### Changed

- inline comments, outlines, and margin comments now state the real reason — future twists and out-of-POV secrets included — instead of leaving `"keep this wording"` stubs and separate per-chapter secret notes. ([#41](https://github.com/haowjy/creative-writing-skills/pull/41))
- POV-limited `writer` revisions on chapters with spoiler-bearing comments now use `prose` clean reads and POV-safe briefs (adding no duplicate inline comments), with the lead updating affected inline comments afterward. ([#41](https://github.com/haowjy/creative-writing-skills/pull/41))
- chapters now stay to their outline (plus one working note only when diagrams, setup/payoff lists, blocking maps, or dropped takes need one) and arc-level catch-up summaries instead of spawning four `.context/` files per chapter. ([#41](https://github.com/haowjy/creative-writing-skills/pull/41))
- `critic` now defaults to `astra` (with `opus` and `neon` as backups) and `muse` adds `astra` as its third backup, rotating `muse` (`opus`), `writer` (`neon`), and `critic` (`astra`) across three model families. ([#42](https://github.com/haowjy/creative-writing-skills/pull/42))

### Fixed

- inline comments now check claims against the page as it stands, separate author-stated intent from inferred readings, and name **inline comments** vs. **margin comments** explicitly. ([#41](https://github.com/haowjy/creative-writing-skills/pull/41))

## [0.21.1] - 2026-12-30

### Added

- install docs cover Pi (skills through Mars CLI or Meridian CLI with `--link pi`; agents only through Meridian CLI) and installing the Meridian Flow plugin beside these skills in one step. ([#38](https://github.com/haowjy/creative-writing-skills/pull/38))

### Changed

- installing with Mars CLI is now one command, `add haowjy/creative-writing-skills --link <tool>`, with no separate `init`. Run it again with another tool to add that one. ([#39](https://github.com/haowjy/creative-writing-skills/pull/39))
- `critic`, `reader-sim` and `writer` are `mode: subagent`, so Meridian Flow's Agent picker no longer offers them for a new chat. The lead agents still spawn them. ([#40](https://github.com/haowjy/creative-writing-skills/pull/40))

## [0.21.0] - 2026-12-30

### Changed

- renamed `/spine-rethink` to domain-agnostic `/rethink` (29 lines, wired to `press` as well as `muse`/`spark`/`critic`), cut its prescriptive lenses and sizing boilerplate, and added universal WHY openings across 10 other skills. ([#37](https://github.com/haowjy/creative-writing-skills/pull/37))

## [0.20.1] - 2026-12-30

### Changed

- `/iceberg-theory` now leads with why HTML comments carry backstage notes (staying beside the beat while stripping cleanly for blind reads and publishing) and records deliberate omissions so later passes neither spell out subtext nor cut quiet setup as filler. ([#35](https://github.com/haowjy/creative-writing-skills/pull/35))

### Removed

- the `claude-no-scripts` edition (`editions/claude-no-scripts/`, `scripts/build_claude_no_scripts.py`, and its CI/release steps); Claude.ai and Claude Code continue shipping via the full plugin, marketplace, and release `.skill` zips. ([#36](https://github.com/haowjy/creative-writing-skills/pull/36))

## [0.20.0] - 2026-12-30

### Added

- five dedicated guides (`docs/muse.md`, `docs/spark.md`, `docs/press.md`, `docs/iceberg-theory.md`, `docs/writing-loop.md`), Mars CLI zero-install section in `docs/install.md`, and linked agent/skill entries in `docs/skills.md`. ([#32](https://github.com/haowjy/creative-writing-skills/pull/32))

### Changed

- sharpen `README.md` around primary-source structural failure modes, the three lead agents (`muse`, `spark`, `press`), upfront linked commands, and verified zero-install Mars CLI (`npx -y @meridian-flow/mars-agents` / `uvx --from mars-agents mars`). ([#32](https://github.com/haowjy/creative-writing-skills/pull/32))
- updated `kb-lead` references, package agent overrides, and `claude-no-scripts` edition rules to `sweeper` (bumping `meridian-base` to `>=0.36.0, <0.37.0`). ([#34](https://github.com/haowjy/creative-writing-skills/pull/34))
- The plugin bundles [meridian-base 0.36.0](https://github.com/haowjy/meridian-base/blob/v0.36.0/CHANGELOG.md), up from 0.35.31.

## [0.19.1] - 2026-12-30

### Changed

- `/iceberg-theory`, `/spine-rethink`, and `/creative-research` now appear in user `/` menus while staying `model-invocable: false`. ([#33](https://github.com/haowjy/creative-writing-skills/pull/33))
- The plugin bundles [meridian-base 0.35.31](https://github.com/haowjy/meridian-base/blob/v0.35.31/CHANGELOG.md), up from 0.35.30.

## [0.19.0] - 2026-12-29

### Changed

- `/muse` (renamed from `/creative-writing-muse`), `/spark`, and `/press` now act as the three primary skill entry points and pull in their companion skills and subagents via Mars 0.56.14 cascades. ([#31](https://github.com/haowjy/creative-writing-skills/pull/31))
- `/spark` now runs strictly inline in a single chat without spawning subagents, and ships in Claude.ai `.skill` zips. ([#31](https://github.com/haowjy/creative-writing-skills/pull/31))
- internal craft, workflow, and worker skills set `user-invocable: false` so slash pickers on Claude Code, Antigravity, and Meridian Flow show only front-door skills and writer tools; `/reader-sim`, `/character-sim`, and `/critic` load their worker skills directly in fresh skills-only chats. ([#31](https://github.com/haowjy/creative-writing-skills/pull/31))
- `/press` is split into a lean `SKILL.md` with focused `resources/craft-and-forms.md` and `resources/sources.md`, and AI tells add discourse-level paragraph-sequence and mid-piece texture checks. ([#31](https://github.com/haowjy/creative-writing-skills/pull/31))
- The plugin bundles [meridian-base 0.35.30](https://github.com/haowjy/meridian-base/blob/v0.35.30/CHANGELOG.md), up from 0.35.29.

### Fixed

- quarantined experimental media/3D skills (`media-production`, `scene-blocking`, `screen-and-sound-craft`) off `muse` and `spark` Turn-1 lists so they never auto-load. ([#31](https://github.com/haowjy/creative-writing-skills/pull/31))

### Removed

- the unused `brainstormer` launcher skill (the `brainstormer` agent and `/brainstorm` stay) and unreferenced `zoom-out` from `meridian-base`. ([#31](https://github.com/haowjy/creative-writing-skills/pull/31))

## [0.18.20] - 2026-12-29

### Removed

- `writing-sync`, which copied chosen files to Google Docs and back, no longer comes with this package. It is still available on its own from [haowjy/writing-sync](https://github.com/haowjy/writing-sync). ([#30](https://github.com/haowjy/creative-writing-skills/pull/30))

## [0.18.19] - 2026-12-29

### Removed

- the edition in Claude's plugin directory no longer includes `session-miner`, because the directory doesn't allow plugins that read past chats. The full plugin keeps it. ([#29](https://github.com/haowjy/creative-writing-skills/pull/29))

## [0.18.18] - 2026-12-29

### Removed

- the edition in Claude's plugin directory no longer includes `media-production`, because the directory doesn't allow AI image, video or audio generation. The full plugin keeps it. ([#28](https://github.com/haowjy/creative-writing-skills/pull/28))

## [0.18.17] - 2026-12-29

### Changed

- plain `meridian` starts `muse` in a project that uses this package, unless you set another default agent. ([#27](https://github.com/haowjy/creative-writing-skills/pull/27))
- this package needs Meridian 0.45. On an older version, upgrade Meridian before you update the package; otherwise syncing stops with an error. ([#27](https://github.com/haowjy/creative-writing-skills/pull/27))
- the setup steps link tools by name (`--link claude`), and several at once with a comma (`--link claude,codex`). ([#27](https://github.com/haowjy/creative-writing-skills/pull/27))

## [0.18.16] - 2026-12-29

### Added

- the README of the edition in Claude's plugin directory names every outside service a skill can use and what that service receives, and says that nothing reaches the developer. ([#26](https://github.com/haowjy/creative-writing-skills/pull/26))

## [0.18.15] - 2026-12-29

### Added

- `style_stats.py` reads dialogue in single quotes, shows pronouns outside dialogue, gives line numbers for nearby repeats, and prints "not measured" when it can't read how dialogue is marked. ([#25](https://github.com/haowjy/creative-writing-skills/pull/25))
- `style_stats.py` prints a "Check:" line with line numbers for passages it may have read wrong, such as a quote left open or a quoted phrase that looks like speech. ([#25](https://github.com/haowjy/creative-writing-skills/pull/25))
- `style_stats.py` says how many places may or may not end a sentence, such as `"Please!" James begged.`, and the lowest and highest sentence count they allow. ([#25](https://github.com/haowjy/creative-writing-skills/pull/25))

### Changed

- `story-review` and `style-creator` measure prose with one script, `style_stats.py`; `analyze.py` is gone. Baselines saved from either script no longer compare: measure those chapters again. ([#25](https://github.com/haowjy/creative-writing-skills/pull/25))
- the edition in Claude's plugin directory moves from `plugin/claude-ai` to `plugin/claude-no-scripts`. The plugin's name is the same. ([#25](https://github.com/haowjy/creative-writing-skills/pull/25))
- that edition counts by the script's rules, says the count is its own, and offers claude.ai users the full plugin, which has the script. ([#25](https://github.com/haowjy/creative-writing-skills/pull/25))
- the install guide says which zip to upload to Claude.ai, that the marketplace needs no folder path, and to add `style-creator` when uploading skills one at a time. ([#25](https://github.com/haowjy/creative-writing-skills/pull/25))

### Fixed

- sentence counts handle closing quotes, "Mr." and dialogue tags, and "I'd" or "he's" now count as pronouns. ([#25](https://github.com/haowjy/creative-writing-skills/pull/25))
- `style_stats.py --voices` counts a paragraph only when a tag naming one speaker for certain stands next to every quote in it. It used to credit some lines to whoever the narration mentioned. ([#25](https://github.com/haowjy/creative-writing-skills/pull/25))
- comment files written by the directory edition now carry the text around the quote, so Meridian Flow can place a comment whose quote appears twice. ([#25](https://github.com/haowjy/creative-writing-skills/pull/25))

## [0.18.14] - 2026-12-29

### Added

- a text-only edition of the plugin in `plugin/claude-ai/`, built by `scripts/build_claude_ai.py`, for Claude's plugin directory (chat and Cowork). It leaves out `webfetch`, `websearch` and `ai-checker`, and its `atlas`, `writing-sync` and `scene-blocking` work without programs. ([#23](https://github.com/haowjy/creative-writing-skills/pull/23))

### Changed

- `story-review` and `iceberg-theory` now refer to Meridian Flow's split comment tools instead of the retired single `comment` tool. ([#24](https://github.com/haowjy/creative-writing-skills/pull/24))
- The plugin bundles [meridian-base 0.35.29](https://github.com/haowjy/meridian-base/blob/v0.35.29/CHANGELOG.md), up from 0.35.26.
- The plugin bundles [writing-sync 0.2.2](https://github.com/haowjy/writing-sync/blob/v0.2.2/CHANGELOG.md), up from 0.2.1.

## [0.18.13] - 2026-12-28

- Rebuild plugin against `meridian-base` v0.35.26 (`kb-capture` source-verification scope).

## [0.18.12] - 2026-12-28

- Add optional user-facing launcher skills `/critic` and `/brainstormer` (`model-invocable: false`, `mode-shift`) for slash-command dispatch.

## [0.18.11] - 2026-12-28

- `/press`: verify factual claims, figures, quotes, and technical premises the writer themselves brings in chat or notes against primary sources too (angle, voice, and judgment calls stay the writer's; facts still get checked before drafting).

## [0.18.10] - 2026-12-28

- docs: rewrite `README.md` with real examples (`examples/we-killed-the-dragon/`) and split installation, workflow, skills, and migration guides into `docs/`.
- feat(reader-sim, character-sim): split `skills/reader-sim` and `skills/character-sim` into user-facing `mode-shift` launchers (`model-invocable: false`) that prepare isolated blind/POV-safe briefs and spawn the subagent (or point to a fresh chat on skills-only hosts), moving the worker methods to `skills/reader-sim-skill` and `skills/character-sim-skill`.
- fix(press, draft-separately, iceberg-theory): resolve README link-stripping and comment-survival deadlock (manuscripts publish from `prose`, public repo docs/READMEs ship from `focus` with lasting rationale in `.context/`), tighten work-dir / blind-reader draft naming / cold-reader link rules, add docs/READMEs and command verification to `press`, drop `/ai-checker` override, and close outline/revision shortcuts.
- fix(agents, skills): move `draft-separately` and `iceberg-theory` back into `skills.load` on `press`, `muse`, and `spark` so draft isolation, `.context/` notes, inline comments, and clean reads load reliably on startup (including interactive `agy` and built plugins); sharpen `description` load triggers in `draft-separately`, `iceberg-theory`, `writing-principles`, `story-planning`, and `story-review` to open with concrete task/artifact triggers; colocate `press`'s prose-skill load trigger at `## Structure Before Polish` and stop mid-review draft edits; fix stale OpenCode skill-only mentions across `creative-writing-muse`, `project-setup`, and `docs/architecture.md`; update `docs/watching.md`.

## [0.18.9] - 2026-12-28

## [0.18.8] - 2026-12-28

## [0.18.7] - 2026-12-28

- feat(agents): update `press` model order (`neon` → `opus` → `astra` → `sonnet` → `hy4-flash` → `haiku` → `glm-flash` → `luna`) and promote `hy4-flash` (`Hy4.1-flash`) across budget fallbacks (`writer`: promote from `no-fallback` to `hy4-flash` → `glm-flash`; `spark`: `glm-flash` → `hy4-flash` → `haiku`; `muse`: `glm-flash` → `hy4-flash` → `deepseek`; `brainstormer`: `glm-flash` → `hy4-flash` → `haiku` → `luna`, dropping `kimi` and its stale habit note in `story-context.md`).

## [0.18.6] - 2026-12-28

- perf(agents, skills): move phase-specific skills from `skills.load` to `skills.available` on `spark` (7 → 2: `spark`, `story-workflow`), `muse` (6 → 2: `creative-writing-muse`, `story-workflow`), and `press` (5 → 1: `press`), cutting eagerly loaded skill text by ~71–75%; keep lightweight inline pointers in `spark`, `creative-writing-muse`, `story-workflow`, `press`, and `writing-loop`, front-load triggers in `story-memory` and `writing-principles` descriptions, and drop unused `story-memory` from `character-sim`'s `skills.available`.
- feat(agents): add bottom-of-list budget model fallbacks so agents degrade cleanly when only default-on budget models are enabled (`muse`: `glm-flash`, `deepseek`; `spark`: `haiku` ahead of `luna`; `press`: `haiku`, `hy4-flash` ahead of `luna`; `critic`: `deepseek`, `haiku`, `glm-flash`; `reader-sim`: `deepseek`, `glm-flash`; `writer` & `brainstormer`: `haiku`, `luna`), preserving all existing top-of-list defaults and ordering.
- fix(character-sim, story-memory, iceberg-theory): clarify that `character-sim` briefs include the character's own secrets (excerpting only pages holding plans, later-chapter canon, or facts they don't know yet), and instruct `character-sim` to read passed character/reference sheets with `format: "full"` (when supported) and follow relevant linked notes the character knows while keeping default `prose` clean reads on drafted chapters/scenes.
- Bundle `meridian-base` `v0.35.21` (trims `kb-lead`'s eager `skills.load` and adds budget-model fallbacks across base agents).

## [0.18.5] - 2026-12-28

- `reader-sim` and `character-sim` set `standing-context: false`: meridian-cli no longer points them at the project's standing orders and the work item's goal, and Meridian Flow hides the Work's name, goal and status along with `AGENTS.md`. This replaces `harness-overrides.meridian-flow.load-agents-md`.

## [0.18.4] - 2026-12-28

- feat(press, writing-principles, iceberg-theory): rename `nonfiction-writing` skill to `press` and fold `writing-principles/resources/nonfiction.md` directly into it (eliminating the second-hop miss); add firsthand-reading, receipt-vs-citation, and source-vetting rules; make `cold-reader` (docs/explainers/tutorials) or blind `reader-sim` (everything else, jargon-free briefs) plus already-installed `/ai-checker` default on full drafts (and note `/writing-loop` must be writer-invoked); add `handoff` to `press`'s `skills.available` (note: this also exposes `handoff` on the shared harness skill list); and require scrubbing internal author-to-agent notes before publishing raw/annotated Iceberg views.
- feat(mars.toml): wire `[package.agents.web-researcher.skills]` (`creative-research`) and `[package.agents.kb-lead]` (`story-memory` + prose-chapter boundary via `append-instructions`) onto `meridian-base` dependency agents (requires Mars `>=0.55.9`).

## [0.18.3] - 2026-12-27

- docs(spine-rethink): update `# Rethink Spine` heading to `# Spine Rethink`.

## [0.18.2] - 2026-12-27

- refactor(spine-rethink): rename `rethink-spine` to `spine-rethink` for cleaner tab-completion (no prefix collision with `rethink-structure`).

## [0.18.1] - 2026-12-27

- perf(iceberg-theory, story-workflow, story-memory, creative-writing-muse, spark, creative-writing-craft, nonfiction-writing, creative-research, agents): cut chapter token/request cost across four levers — drop post-edit whole-section reread mandates (letting models and Flow's CRDT edit echo handle edit verification, skipping outline/KB/state-note churn on minor edits that change no beat or fact, and updating all affected pages in one pass before showing when one does), narrow draft inline comments from every paragraph to per-beat plus load-bearing/fragile paragraphs only, replace the prescriptive two-background-researchers recipe in `story-workflow` with a concise grounding reminder (folding finds in before drafting, with matching `/creative-research` trigger), strengthen `explorer` delegation in `story-memory` to keep main-chat context lean, move the `kb-lead` prose-chapter rule into `/story-memory` and drop per-spawn skill-loading boilerplate in favor of `mars-agents#674`, and trim wording across `muse`'s Turn-1 preloaded skills and verbose agent descriptions.

## [0.18.0] - 2026-12-27

- feat(style-creator, story-memory, story-workflow, project-setup, nonfiction-writing): revive `style-creator` as a focused skill (replacing `creative-writing-craft/resources/style-analysis.md`, available on `muse`, `spark`, and `press`) for building, calibrating, and maintaining narrator voice guides (`kb/styles/<voice-name>.md`), per-character voice sheets (`kb/styles/characters/<name>.md`), and a separate editorial style sheet (`kb/styles/style-sheet.md`) from author-approved samples; ships `scripts/style_stats.py` (English/Latin surface cadence stats + `--voices` per-speaker dialogue comparison), a selective 4-layer style mechanics menu (`resources/style-mechanics.md`), multi-voice anti-bleed checks and style-sheet guide (`resources/voices-and-style-sheet.md`), author-edit calibration triples (no LLM style-judging), and default refresh triggers in `/story-workflow`.
- feat(story-memory, story-workflow, reader-sim, character-sim): frame `reader-sim` and `character-sim` memory entries as summaries for their own future selves (adding closed-arc `<arc>.<character>-memory.md` rollups to match `reader-sim`), add `## Catch-Up Summaries` to `story-reference-writing.md` with `#heading` and `#:~:text=...` quote-anchored links, route to catch-up summaries and `.context/*-memory.md` from folder `AGENTS.md`, and instruct leads and writers to work from summaries first on later parts and target specific sections/passages instead of loading whole earlier chapters.
- feat(character-sim, reader-sim, story-memory, story-workflow): pass POV-safe KB files by path (excerpting only pages with secrets, exception links, or later-chapter facts) into `character-sim` briefs while keeping `kb/` search closed, add `harness-overrides.meridian-flow.read: prose` on `character-sim` so drafted chapters can be passed by path without leaking inline notes or links, align `skills/reader-sim` on passing files/prior reader-memory entries and flagging clashes with what the reader remembers from earlier, and trigger a default post-draft `character-sim` check (voice, agency, and knowledge/memory breaks, reply-only and out of `*-memory.md`) on substantial drafts with a key character turn or maintained `*-memory.md` entries.

## [0.17.39] - 2026-12-27

- `writer`, `critic`, `reader-sim`, `brainstormer`, `character-sim`: `when` notes only where they change which model to pick, now that `meridian spawn subagents` prints them. How to brief around each model's habits moved to `/story-memory` `resources/story-context.md`.

## [0.17.38] - 2026-12-27

- feat(reader-sim, character-sim, iceberg-theory, story-memory, arc-loop): default reader and character memory to `.context/` beside the chapters as `*-memory.md` (`ch01.reader-memory.md`, `ch01.<persona>-reader-memory.md`, `ch01.<character>-memory.md` with first-line `For [Chapter N](../<chapter file>)`, and `<arc>.reader-memory.md` with no `For` line), tell `/iceberg-theory` to leave `*-memory.md` files alone, flatten the sims' read limit to explicit briefed files only, and deduplicate the convention into `kb-layout.md`.

## [0.17.37] - 2026-12-27

- Bundle `meridian-base` `0.35.17` (`kb-lead`/`/kb-capture` agent-retrieval optimization and `kb_metrics.py`, plus `wsearch` TinyFish fallback).
- feat(project-setup, story-memory): suggest grouping longer manuscripts one level deep by whatever story unit fits the work (arcs, acts, parts, volumes, or contained stretches) so chapters and their `.context/` notes stay bounded instead of piling into one flat folder.
- feat(reader-sim, character-sim, story-memory, arc-loop): add agent-maintained reader-memory and character-memory folders (kept outside `kb/` at whatever path fits the project, so `kb/AGENTS.md` never auto-loads into blind/POV runs; supports `.context/` notes with `For [Chapter N](...)` so Meridian Flow attaches them to chapters while briefs pass explicit paths only) — per-chapter entries written from scratch (replacing prior rounds without reading them), closed-arc rollups, recurring-persona subfolders, draft isolation before acceptance, no improvised events in character memory, and invalidation/sequential rebuild after accepted edits.
- feat(agents): grant `write: allow` and `edit: allow` to `reader-sim` and `character-sim` under `sandbox: workspace-write` with `web: deny` and `network: deny` (enforcing offline shell on Claude and Codex while keeping `bash: allow` for Codex shell reads and Meridian Flow's `harness-overrides`).

## [0.17.36] - 2026-12-26

- Drop boilerplate `notebook: deny` from all agent profiles (clears `disallowedTools: [NotebookEdit]` from primary agents, and bundled `meridian-base 0.35.15` agents).
- Add `agent: deny` to leaf workers (`writer`, `critic`, `reader-sim`, `character-sim`) and tighten `reader-sim` and `character-sim` to `sandbox: read-only` without `approval: never` (matching `cold-reader`, with explicit `web: allow` so built-in web tools stay allowed without prompting).
- Rebuild `plugin/` with Mars `0.55.3` (`agy 1.6.4` tool list including `generate_image`, `generate_speech`, `generate_music`, `write_file`, `edit_file`, and separate passive paragraph for `skills.available`).

## [0.17.35] - 2026-12-26

- feat(iceberg-theory): rename `writing-graph` to `iceberg-theory`, extend the iceberg surface + inline-comment convention to outlines and pitches (terse surface events in order so `prose` clean reads strip outlines automatically for blind `reader-sim`, rationale and metadata in inline comments), explain progressive-disclosure linking across text and notes (stripped by clean reads while keeping external URLs), and move the secret/future-twist guard (stated or linked) into Inline Comments.
- feat(critic, story-review): let `critic` read documents `full` (removing its Meridian Flow `read: focus` override) so it sees iceberg outlines, fragile-line guards, and intent vs. execution, with an explicit rule that an inline comment never excuses a page-level miss while earlier critics' notes and margin comments stay unread.
- feat(story-workflow, story-planning, writing-loop): bound top-down planning to two levels above prose (partial arc spine when planning a book or arc, then just-in-time chapter/scene beats — routine chapters still go straight to draft), forbid pre-drafted prose or paragraph checklists in outlines, require a whole-file reread after writing or targeted edits for literal sense, seams, and comment/link sync, and let `muse`/`spark` fix unambiguous mechanical or literal defects in an unshown draft before presenting.

## [0.17.34] - 2026-12-26

- feat(writing-graph): extract inline comments, cross-linking, `.context/` working notes, clean reads, and margin comments (`clean_read.py`, `comment.py`) out of `creative-writing-craft` and `story-memory` into a dedicated `writing-graph` skill loaded by `writer`, `spark`, `muse`, and `press` (available on `critic`).

## [0.17.33] - 2026-12-26

- The bundled `research-web` (meridian-base 0.35.14) covers how people live, by country, age and class, and names specific trends instead of categories.

## [0.17.32] - 2026-12-26

- fix(story-memory, project-setup): resolve `critic` brief contradiction on outlines/intent, fix the `reader-sim` auto-loaded `AGENTS.md` wording outside Meridian Flow, and tighten cold-read clarity and repetition across `story-memory` and `project-setup`.

## [0.17.31] - 2026-12-26

- fix(story-memory, project-setup): say most agents (including drafting and critique) load root `AGENTS.md` rather than every agent or blind readers, now that `reader-sim` and `character-sim` skip auto-loaded `AGENTS.md` in Meridian Flow.

## [0.17.30] - 2026-12-26

- feat(story-memory, project-setup): keep root `AGENTS.md` short, current, and spoiler-free; list `kb/AGENTS.md` and `kb/README.md` in `kb-layout.md` with minimal starting examples, have `project-setup` create the notes folder's `AGENTS.md`, and pass author content/language limits to `character-sim`.
- feat(reader-sim, character-sim): set `harness-overrides.meridian-flow.load-agents-md: false` (takes effect once Meridian Flow reads the key) so blind-reader and in-character runs skip auto-loaded `AGENTS.md` files.
- fix(project-setup): align `resources/meridian-flow.md` template folders and default `book` agent with Meridian Flow.

## [0.17.29] - 2026-12-26

- `creative-research`: for a story set now, or to judge worn-out tropes, looks at what people are into right now, using meridian-base's new trends page.
- The bundled `webfetch` reads Royal Road and Webnovel lists in full and in seconds, and Reddit questions go to an OpenAI model's search.

## [0.17.28] - 2026-12-25

- The bundled `websearch`, `webfetch` and `research-web` skills (meridian-base 0.35.12) use the built-in web search and page fetch first.

## [0.17.27] - 2026-12-25

- Updated default model order for `writer` (`neon` -> `opus` -> `astra`, `carbon` on request), `critic` (`opus` -> `neon` -> `astra`, `carbon` on request), and `reader-sim` (`astra` -> `opus` -> `neon`).

## [0.17.26] - 2026-12-25

- `rethink-spine` now sets `model-invocable: false` (remains in `available` on `critic`, `muse`, and `spark`).
- Added `correct` and `qi-layer` to `available` on `muse`, `spark`, and `press` (plus `knowledge-layers` on `muse` and `spark`), and `media-production` + `screen-and-sound-craft` to `available` on `muse` and `spark`.
- Set `[package].repository` and rebuilt `plugin/` with Mars 0.52.3 so manifests emit `repository` and `.mars-provenance.json` maps bundled skills and agents to their source packages.

## [0.17.25] - 2026-12-25

- fix(story-memory, reader-sim, critic): in Meridian Flow, a blind reader or critic gets the chapter itself, whose read hides the author's inline comments, instead of a stripped copy
- fix(story-review, reader-sim): a skipped paragraph number is a hidden comment, not missing story, and reviewers keep out of the shell

## [0.17.24] - 2026-12-24

- feat: agents do their own work in a separate draft until the author says yes

## [0.17.23] - 2026-12-24

- writing-principles: fit the style to the page, and don't open paragraphs by summing up
- feat(creative-writing-craft): give every paragraph an inline comment from the first draft
- feat(creative-writing-craft): paragraph comments say only what the paragraph doesn't show
- feat(story-review): critic asks how someone would know that, and whether a line only excuses another

## [0.17.22] - 2026-12-24

- writing-principles: fit the style to the page, and don't open paragraphs by summing up
- feat(creative-writing-craft): give every paragraph an inline comment from the first draft
- feat(creative-writing-craft): paragraph comments say only what the paragraph doesn't show

## [0.17.21] - 2026-12-24

- writing-principles: fit the style to the page, and don't open paragraphs by summing up
- feat(creative-writing-craft): give every paragraph an inline comment from the first draft

## [0.17.20] - 2026-12-23

- writing-principles: fit the style to the page, and don't open paragraphs by summing up

## [0.17.19] - 2026-12-23

- feat(creative-writing-craft): stop prescribing how inline comments are written

## [0.17.18] - 2026-12-23

- feat(story-memory): record where the author is now, not what they said

## [0.17.17] - 2026-12-23

- Removed sentences that defended the setup, argued with nobody, or came from one past project, across the agents and skills. Model notes say what each model is good at and what to watch for, without benchmark names.
- `/writing-principles`: American English spelling by default; the author's own spelling wins.
- `/scene-blocking`: the default figure color is `gray`; `grey` still works.
- `project-setup` in Meridian Flow no longer points to the wrong section for who the story is for.

## [0.17.16] - 2026-12-23

- `critic` is exhaustive by default: one critic covers structure, character, voice, prose, continuity, and facts, one topic at a time. It keeps a notes file and leaves margin comments on the passages it's about, so it now has write and edit access; the draft stays unchanged. A brief can still narrow it to one topic or edit level.
- `reader-sim` is now a critic strictly from the reader's point of view, and harder to keep: it says where the draft would lose a reader, including what it noticed and forgave.
- `/writing-loop` on chapters runs one blind `reader-sim` and one `critic` per round, with another only for a named risk. A complaint that comes back from an earlier round or loop gets fixed at its cause.
- `/swarm` for stories no longer waits for the author to approve its plan: `muse` says what it's running and starts.
- Margin comments: whoever fixes one replies with what changed and resolves it; one that needs the author's decision stays open.

## [0.17.15] - 2026-12-23

- Paragraph comments are now the default for finished prose: once the author is happy with a chapter's draft, `/story-workflow` adds a comment above each paragraph saying what it does and why it's worded that way, instead of only when a brief asked. Wording with no job is cut or replaced, and the changes are listed; nothing waits for another approval.
- Methods that waited for someone to ask are now the normal way of working: parallel `brainstormer`s once the author's sparks are in, testing a premise or arc with `/grill`'s questions before locking it, `analyze.py` and `/ai-checker` on chapter-length critiques, and racing takes for a new arc's voice.
- Research is now a normal step of story work (`/story-workflow` § Research the Story): real life and similar stories are looked up when a story, arc or major character starts, before each chapter or major scene is outlined, when a detail is a guess, and when the author or a reader asks "why?" or "is that realistic?". `muse`, `spark`, `/writing-loop` and `/arc-loop` follow it.
- `critic` now checks what a draft leans on (events, jobs, customs, how people behave, closeness to known stories) against the project's research and the web, and links what it found. It has web access and the research skills, and leads pass it the research folder.
- `/rethink-spine` can now be loaded by the model, on a second fix to the same spot as well as on a flat story, and has a quick version for a line, beat, or scene.
- `/worldbuilding` § Name What Each Part Is Borrowed From: world pages name the real cultures, periods, and stories behind each part, and a custom a scene leans on lets the reader work out why people keep it. `critic` asks whether the people would really do it or the scene needed it.
- `/writing-principles` § LLM Habits to Push Against now names the sunk-cost habits seen in real sessions: excusing an odd detail, inventing a fact so a scene works, researching to justify a choice, bringing back a rejected idea. Its AI tells are now split into structure (neat closing lines, everything paying off, one even rhythm) and prose and style. `muse` now loads the skill from the start.
- `/worldbuilding`: new `resources/names-and-titles.md` on the many ways to choose a character name, book title or chapter title, when each fits, and offering several sets instead of one favorite.
- `/worldbuilding` and `/creative-writing-craft` descriptions name more of what they cover (naming and titles; style files, inline comments, psychology and non-human minds).

## [0.17.14] - 2026-12-23

- `writer`, `brainstormer`: `glm-flash` is now a backup above `kimi`.
- `character-sim`: `deepseek` is a new backup above `kimi`.

## [0.17.13] - 2026-12-23

- **`/writing-loop` pre-flight, evidence-gated `character-sim` default, grounded familiarity, and step-back deduplication (`agents/`, `skills/`, `AGENTS.md`, `docs/`):**
  - `/writing-loop` now inspects the artifact and available agents/models first and states the plan (pre-flight spawns included, using real agent names and models) before spawning anything; pre-flight runs once outside the round cap on new fiction prose (blind `reader-sim` + foundation-challenging `critic` on untested outlines, `character-sim` and `/creative-research` per `/story-workflow` § Produce, skipped when the artifact itself is an outline or premise to avoid duplicate reviews), with foundation objections outside open drafting room listed in the handback and pauses limited to missing direction or holes requiring canon/direction changes.
  - `/story-workflow` § Produce is now the single source of truth for defaulting `character-sim` when no accepted page or earlier sim covers how a character sounds or acts in a scene (new voice, post-time-skip change, unfamiliar turn/confrontation, or plot-forced/flat beat) and for scoping `/creative-research` to specific real situations rather than ordinary human scenes; `story-context.md` adds a `### Character-Sim` briefing rule (leaving out planned outcomes and doubts), `character-sim/SKILL.md` works strictly from passed files instead of searching `kb/`/outlines, `agents/character-sim.md` drops always-loaded `/writing-principles` so in-character speech isn't pulled toward tight economy, and `writing-loop` runs `character-sim` before repairing stiff/plot-forced prose findings.
  - Added **Grounded familiarity** to `story-architecture.md` and `rethink-spine` (recognizable human, social, historical, or rule-based foothold anchored in both intended audience(s)/demographic(s) — single, multiple, or broad — and the author's own demographic and lived background, respecting `/worldbuilding`'s values contract and allowing overt retellings/parodies/homages), and wired audience/author demographics into `project-setup` (including `meridian-flow.md`, keeping author background in `kb/styles/` or Flow Personal Space `AGENTS.md` rather than project `AGENTS.md` so blind `reader-sim` stays clean), `story-workflow`, `reader-sim`, and `story-context.md` (varying contrasting `reader-sim` personas for multiple or broad audiences).
  - **Step-back seam cleanup & cuts:** fixed outline-check contradiction (`review-and-stuck.md` now scopes pre-draft outline checks to premises, arc outlines, and story-turning chapter outlines while routine chapter outlines go straight to draft), confirmed-beat lock vs. discovery in `outlining.md`, and `"accepted"` canon terminology in `kb-layout.md`; moved the `"not set up yet"` + `"story notes"` rule into `/story-workflow` (removing copies from `creative-writing-muse` and `agents/spark.md`); deduplicated always-loaded text in `story-workflow` (~-390w), `spark` (~-110w), and `story-memory` (~-130w) plus on-demand copies across `prose-modes.md`, `chapter-notes.md`, `story-context.md`, `rethink-spine`, `outlining.md`, and `review-and-stuck.md`; moved maintainer Watching items from `AGENTS.md` to `docs/watching.md`; fixed stale `README.md` `brainstormer` entry.
  - **Removed 4 deprecated agents:** deleted `continuity-checker`, `creative-researcher`, `outliner`, and `style-creator` (previously deprecated in v0.14–v0.15; built plugin copies lacked `model-invocable: false`). Use `critic` (continuity + `/shared-dao`), `web-researcher` + `/creative-research`, `muse`/`spark` or `subagent` + `/story-planning`, and `muse` or `subagent` + `/creative-writing-craft` instead.

## [0.17.12] - 2026-12-23

- Upgraded bundled `meridian-base` to `v0.35.5` (decouples `/brainstorm` from `/intent-modeling` and scopes `/intent-modeling` sweeps/weighing so open brainstorming and surgical prose edits stay clean).

## [0.17.11] - 2026-12-23

- **First-principles seam & flexibility cleanup (`agents/`, `/story-workflow`, `/writing-loop`, `/worldbuilding`, `/creative-writing-craft`, `/story-memory`, `/arc-loop`):**
  - Switched `critic`'s Meridian Flow override from `read: prose` to `read: focus` so continuity reviews can follow KB links while still stripping inline drafting comments (`reader-sim` stays `read: prose`).
  - Wired `atlas` (which is `model-invocable: false`), `research-web`, and `writing-sync` into `muse` and `spark` `available` (plus `swarm` and `session-miner` on `spark`, `atlas`/`writing-sync`/`session-miner` on `press`), and removed `shared-dao` and `story-review` from `writer`'s `available`.
  - Trimmed always-loaded skills on `muse` (5 → 3: dropped `intent-modeling`, moved `writing-principles` to `available` and pointed inline edits to `/writing-principles` + `/creative-writing-craft`) and `brainstormer` (4 → 1: `[brainstorm]` only, moving `story-planning` to `available`) so surgical edits and non-brainstorm turns aren't overridden by `intent-modeling` and `brainstormer` drops 10 KB of canon ceremony. *(Follow-up in `meridian-base`: `/brainstorm` still opens with `Load /intent-modeling`.)*
  - Restored the clean line between interactive `Show Each Draft` and autonomous `/writing-loop`: removed the *"or fix a clear defect once"* silent-rewrite clause from `review-and-stuck.md`, skipped proactive spawns on rough exploratory voice tries, let `spark` run `/writing-loop` directly (drafting inline + spawning clean-context checks), added the nonfiction pre-flight branch in `/writing-loop`, and let `kb-lead` follow the project's `AGENTS.md` without editing accepted prose chapters.
  - Fixed three drifted rules: relative links in inline comments and notes are valid from where the file lives now (rewritten on move), working-name placeholders stay in `.context/` / work-dir ledgers until settled or accepted rather than creating unaccepted `kb/` stubs, margin comments are scoped to Flow / `.comments/` projects, exploratory drafts aren't forced into pre-draft beat skeletons, `action-and-blocking.md` respects `writer`'s brief output path, and the `prose-modes.md` example no longer leaks a future twist.

## [0.17.10] - 2026-12-23

- **Chapter `.context/` beat notes first, top-of-chapter header comments, above-beat inline comments, and entity cross-linking:** `/story-workflow` (and `/arc-loop`) now ensure a chapter's beat outline exists in `.context/` before drafting (using an existing outline rather than duplicating it, starting its first body paragraph below `# Title` with `For [Chapter N](...)` so Meridian Flow attaches it, and updating the outline after drafting to match what was kept). `prose-modes.md` and `chapter-notes.md` now place a top-of-chapter header comment directly under `# Title` (linking the outline, chapter notes, POV, setting, style, and 1-line chapter job), move per-beat inline comments **above** each beat (laying down a 1–2 line beat-comment skeleton first when drafting without a chapter note, keeping confirmed beats under the TK-and-report rule while letting prose discovery win within them), and require linking higher-level entities on first mention in prose (unless revealing an unrevealed identity) and all relied-on notes/beats/entities/rules inside comments, with explicit POV-isolation guards keeping POV-limited writers from opening unpassed links in headers or drafts.
- **Generic, execute-immediately `/writing-loop`:** generalized `/writing-loop` from chapters only to any writing artifact (chapters, scenes, outlines, beat sheets, premises, world/character docs, and nonfiction drafts) with artifact-matched clean-copy prep, and removed the upfront `"OK to start?"` confirmation gate so invoking `/writing-loop` states its plan concisely and launches immediately (pausing beforehand only when direction is missing or a pre-flight check catches a hole requiring a confirmed canon/direction change).

## [0.17.9] - 2026-12-23

- `/rethink-spine`: explicitly prefer fewer moving parts doing double duty (cut, merge, or invert rather than rescuing a weak spine by bolting on another twist, character, or lore layer).

## [0.17.8] - 2026-12-23

- Added `/rethink-spine` (`skills/rethink-spine/SKILL.md`, `metadata.type: mode-shift`), a dual-mode whole-stack story spine teardown skill (lead/author mode and spawned `critic` mode) for when a story stays flat after revision, patches and lore excuses keep piling up, or the author wants to destroy to create: inspects draft, outlines, KB, plans, and author sparks through four foundation lenses, pairs a fresh high-level `critic` with a blind `reader-sim` (plus optional `/creative-research`), separates author bedrock from inherited scaffolding, and presents 2–3 genuinely distinct foundations (including simplify-in-place and destroy-to-create) before any rewrite. Wired `rethink-spine` into `muse`, `spark`, `critic`, `review-and-stuck.md`, and `story-context.md`, added `first-principles` to `muse`, `spark`, and `press`'s `available:` lists, and tightened `/creative-research`'s frontmatter description.

## [0.17.7] - 2026-12-23

- Upgraded `/creative-research` into a dual-mode `mode-shift` skill for grounding and inspiration research (lead/solo mode and spawned-worker mode): checks existing durable research first (project research folder, story notes, attached Spaces/libraries via `explorer`, and `session-miner` when needed), mines real-world events, primary sources, legends/folklore, operational mechanics, and other books/media plus reader reception (directly on narrow/solo runs, or via parallel `web-researcher`s on broad questions), matches output shape to inspiration vs. factual finds using `/research-web` source labels with `Conflicts`, `Contradictions`, and `Gaps`, and saves topic notes durably in the story-notes `research/` folder (`kb/research/` in the default layout) apart from canon while keeping workers out of shared indexes. Added `kb/research/` (with `sources/`) to `/story-memory` `resources/kb-layout.md`, added `Researchers` handoff rules and POV-safe research passing to `story-context.md`, and aligned `/story-workflow`, `/story-planning`, `/spark`, `README.md`, and `docs/architecture.md`.

## [0.17.6] - 2026-12-23

- Made inline comments and cross-linking prescriptive across `/creative-writing-craft` (`resources/prose-modes.md`, `SKILL.md`), `/story-memory` (`SKILL.md`, `resources/chapter-notes.md`, `resources/story-context.md`), `/story-planning` (`resources/outlining.md`), and `agents/writer.md`: second-pass per-beat inline comments (scoped to changed beats on revision/polish, grouping dialogue/action runs) naming the linked outline beat, job, setups/payoffs, kb/canon/plan links, fragile-line guards, and cut test; named phrase-by-phrase (`<phrase> → <job>`) deep-audit pass for explicit tightening/justification audits; linkable chapter outline headings (with optional `/atlas` `.html` cards for dense or requested visual maps); updated Meridian Flow conventions to reflect live links inside inline comments; POV-safe handling keeping secret/forward-twist links in `.context/` notes and passing `prose`-mode clean continuity anchors to POV-limited writers; and hardened `clean_read.py --check` to catch stray HTML comment delimiters (`<!--` / `-->`).

## [0.17.5] - 2026-12-23

- Restored `brainstormer` as an optional subagent for parallel, fresh-context brainstorming angles without chat anchoring (pre-loaded with `/brainstorm`, `/story-planning`, `/story-memory`, and `/intent-modeling`, with `/worldbuilding`, web search `web: allow`, and creative cross-family `models:`), wired into `muse`, `spark`, `/story-workflow`, `/story-planning`, `/arc-loop`, and `swarm-strategies.md`.

## [0.17.4] - 2026-12-23

- `spark`: added `web: allow` to match `muse`.

## [0.17.3] - 2026-12-23

- Reframed `muse` as the delegating fiction lead (`tech-lead` counterpart: delegates drafting, redrafting, and parallel takes to `writer` by default while handling line edits and short examples inline) and `spark` as the solo-drafting partner (`solo-dev` counterpart via new `/spark` skill: drafts inline while spawning clean-context checks and research, preferring lighter listed models).
- Removed the 1-review-per-stretch budget cap and prose-only/named-doubt review gates in `/story-workflow` and `resources/review-and-stuck.md`: both `muse` and `spark` now proactively spawn blind `reader-sim`, `critic`, `character-sim`, and `web-researcher` on premises, stripped outlines/beat sheets, and substantial drafts while preserving `Show Each Draft` (no silent multi-round rewrite loops).
- Extended `reader-sim`, `critic`, `/story-review`, and `story-context.md` to diagnose bare pitches and stripped outlines/beat sheets alongside prose drafts (stripping scene purpose, intended reader questions, and withheld facts so outline reads stay blind).
- Added `skills/creative-writing-craft/resources/psychology-and-minds.md` (1-hop behavioral grounding for human scenes — on-the-record cost, wrong-object fights, justification search, cutting therapy-speak and pop-psych labels — and non-human/animal/alien Umwelt and killjoy checks), wired into `creative-writing-craft`, `critic`'s Character focus, and `character-sim` (plus causal gap, trait–behavior clash, and world-model-breaking ass-pull checks in `prose-critique.md`).
- Moved `explorer` (existing durable docs/KB/references) and `web-researcher` (`/creative-research` for real-world texture and premise contradictions) up into pre-draft premise grounding in `/story-workflow`, added `explorer` to `spark`, and nudged premise reality checks toward cross-family literal-snag models rather than checking a poetic pitch with the same model family.
- Wired `meridian-base`'s `/brainstorm` into `muse`, `spark`, `press` (plus `/grill` on `press`), `/story-workflow`, `/story-planning`, and `review-and-stuck.md`, and excluded `spark` from Claude.ai `.skill` zips.

## [0.17.2] - 2026-12-22

- **`/scene-blocking` tries a flat drawing before 3D:** `scripts/flat.mjs` takes a list of positions, reports who can see or reach what from above or from the side, and draws it to scale as an SVG. It needs only Node, so simple questions no longer need Baku.

## [0.17.1] - 2026-12-22

- **Added `/scene-blocking` (experimental):** mocks a scene with grey 3D figures in Baku (headless Blender), as stills or a short captioned video. The bundled kit (`scripts/blockout.js`) supplies figures, postures, walking, held weapons, sets, cameras and captions, and reports who is out of frame, hidden, out of reach or out of sight, including from anywhere in a given space. The skill suggests building on Astra where available. Resources cover kinds of scene, Baku, and Blender. `model-invocable: false`, like the other experimental skills.
- `/screen-and-sound-craft` and `/media-production` point to it, and `/media-production` can use a mock as the motion reference for a video generator (untested).

## [0.17.0] - 2026-12-22

- **Added `/screen-and-sound-craft` (experimental):** generator-agnostic visual, animation, film, sound, and music storytelling craft plus bidirectional cross-medium translation (`prose → beats/keyframes/sound`, `video/images → prose`, `audio/music → story`, and blind visual/audio review).
- **Added `/media-production` (experimental):** guided media-generation workflow and guardrails (mandatory pre-spend cap gate covering retries and batching, single-asset bypass vs. sequence order, Keyframe A→B pixel locking, video-as-in-betweener delta prompts, dated Dec 2026 `resources/backends.md`, and local FFmpeg timing/sync helper `scripts/impact_assemble.py`).
- Both new skills are `model-invocable: false`, like the rest of the package: the author starts them, so screen and music vocabulary stays out of prose work.
- **Targeted prose-craft upgrades (`creative-writing-craft`, `story-planning`, `docs/research.md` § 8):** adds style-conditioned spacing jumps (`action-and-blocking.md`), stillness and listener focus (`dialogue.md`), tension-vs.-company mundane-act guidance (`pacing.md`), motivated scene endings (`scene-and-openings.md`), and motif fragmentation/transformation (`story-architecture.md`), drawn from perception, film, animation, and music research in `docs/research.md` § 8. Whether these ideas improve prose is untested.
- **`.skill` zip packaging (`scripts/create_skill_zips.py`, `AGENTS.md`):** stops excluding skills with `scripts/` directories and packs `scripts/` alongside `resources/` in `.skill` zips. The scripts still need a shell to run.
- **README:** lists the experimental skills near the top, and what was deprecated or removed since v0.14 with its replacement.

## [0.16.0] - 2026-12-22

- Set `model-invocable: false` across all 9 remaining skills (`creative-research`, `creative-writing-craft`, `nonfiction-writing`, `story-memory`, `story-planning`, `story-review`, `story-workflow`, `worldbuilding`, `writing-principles`) so each Agent sees only the skills it declares under `load`/`available` while writers can still start any skill with `/<skill>`.
- Removed `atlas` from `spark`, `muse`, and `press`'s `skills.available` so writers start `/atlas` explicitly instead of agents picking it up unasked.
- Completed `skills.available` after `meridian-base`'s `model-invocable: false` flip: added `webfetch`/`websearch` to `creative-researcher` and `press`, `intent-modeling`/`grill`/`md-validation` to `spark`, and `md-validation` to `muse`.
- Replaced deprecated `settings.agent_emission = "always"` with `[settings.native_agents]` and `min_mars_version = "0.51.0"`.
- Bundles `meridian-base 0.35.0` (honest `model-invocable: false`, `/atlas` Flow Fast Path + automatic `page:` check, lean `session-miner`).

## [0.15.1] - 2026-12-22

- **Evidence-backed `models:` & `when:` routing (`muse`, `writer`, `critic`, `reader-sim`, `character-sim`):** aligned model ordering and task-first `when:` notes with `meridian-dev-workflow`'s code profiles and late-2026 benchmarks (Lech Mazur CW, AIRoleplayBench, EQ-Bench CW/Longform v3, TrueStandard pushback sycophancy & 23-tell study, AA-PersonalityBench), using standard `meridian-base` aliases only (drops the custom `hy4` alias from `mars.toml`). Moves `neon` to #2 on `muse`/`critic`/`reader-sim`; adds `astra` (`no-fallback: true`), `fable` (`no-fallback: true`), `kimi` (`kimi-k3`), and `grok` where measured; replaces `sonnet`/`sol` on `critic` (high pushback fold) and sets `critic` default effort to `medium`; adds `when:` notes across `character-sim`; keeps `glm-flash` and `hy4-flash` as `no-fallback: true` cheap opt-ins on `writer`.
- **Blind-read & POV-isolation `AGENTS.md` trap (`story-memory/resources/story-context.md`, `project-setup`):** documents that moving to an empty working folder does not stop harnesses from injecting the repo's `AGENTS.md`, so plot premises, arc summaries, and spoilers must stay out of `AGENTS.md` (at most a back-cover blurb) for blind `reader-sim` or POV-isolated `writer` inside a project.
- **Higher-agency `writer` ownership & parallel competing takes (`writer`, `creative-writing-craft/resources/prose-modes.md`, `story-workflow`, `story-memory`, `arc-loop`):** gives `writer` explicit structural freedom on the page within the brief's explicit instructions (ask whether the passage makes sense and fits, cut/reorder/reshape/rewrite from scratch when local edits won't fix what's wrong, while staying scoped on surgical or polish asks), frames prior rulings/beats as never set in stone but never broken silently (use an inline TK + draft the rest + report what stopped fitting and what else in the story would need to change to make it fit), keeps `writer.md` lean and single-source with `prose-modes.md`, supports model-family races in Alternate Take, and surfaces proposing 2–3 parallel `writer` races in `story-workflow` § Produce and `arc-loop` Phase 2 (carrying the winning pilot's model into Phase 3).
- **First-principles skill architecture cleanup:**
  - Slimmed `muse` and `spark`'s always-loaded core by ~37% (`story-workflow` 1,712W -> 894W; `story-memory` 1,472W -> 699W) by moving review-budget/stuck-loop procedures (`story-workflow/resources/review-and-stuck.md`), fiction swarm strategies (`story-workflow/resources/swarm-strategies.md`, moved from `writing-loop/resources/`), and Flow note/script command references (`story-memory/resources/chapter-notes.md`) into 1-hop resources.
  - Isolated single-chat/no-file fallback in the `creative-writing-muse` entry shim (alongside `spark.md`) and removed inline host-capability conditionals from core workflow skills (`story-workflow`, `story-memory`, `nonfiction-writing`, `creative-research`).
  - Eliminated cross-skill direct `resources/` reaches across all 15 skills so each skill points only to its own `resources/` or top-level `/other-skill`, and flattened `story-planning/resources/brainstorming/` into `story-planning/resources/brainstorming.md`.
  - Set `model-invocable: false` on `writing-loop`, `arc-loop`, `reader-sim`, and `character-sim`, removed all four from `muse`'s `available:` (and `character-sim` from `writer`'s `available:`), and raised `requires-mars` to `>=0.51.0`. `writing-loop` and `arc-loop` now ship with `disable-model-invocation: true` in `plugin/claude` (strictly human-invoked; `story-workflow` instructs `muse` to ask the author to invoke the command rather than improvising a loop), and `muse` no longer lists the two sim skills.
- **Names and linked working placeholders (`worldbuilding`, `story-memory`, `arc-loop`):** adds a two-tier placeholder workflow (role placeholders in planning; distinct working names flagged in the project's `vocab.md`/entity list and linked on first mention to a non-spoiler role stub in prose) so drafting doesn't stall or harden invented names into canon, and links locate every chapter and note to search-and-replace cleanly when the author settles the real name.
- **Added `/arc-loop` (experimental):** human-invoked multi-chapter zero-draft sprint on `muse` (distinct sibling to `/writing-loop`, which polishes one chapter): author-confirmed pre-production swarm (explicitly loading `/swarm`) + deep `/grill` with background `kb-lead` capture of current rulings and work-dir `/atlas` maps, mandatory Chapter 1 voice pilot gate, fast 1-pass-per-chapter forward drafting with POV-clean briefs and forward-logged retcons (no per-chapter polishing loops or mid-sprint redrafting), lightweight 3–5 chapter continuity checkpoints, and a whole-arc audit + author decision map.

## [0.15.0] - 2026-12-22

- **Skill-only & Claude.ai packaging cleanup:** adds `scripts/create_plugin_zip.py` to publish a single uploadable `creative-writing-skills-plugin.zip` (from `plugin/claude/`) alongside the release `.skill` zips, excludes multi-agent-only skills (`writing-loop`, `swarm`, `handoff`, `shared-workspace`) from individual `.skill` zips (`scripts/create_skill_zips.py`), and gates subagent-only steps in `story-workflow` (`/writing-loop`, `/swarm`) and `story-memory` (`explorer`, `session-miner`) on hosts that run subagents.
- **First-principles nonfiction reframe (`nonfiction-writing`, `writing-principles/resources/nonfiction.md`, `reader-sim/resources/nonfiction.md`, `press`):** replaces the single thesis-first analytical default with reader jobs and five craft levers (where the point lands, pull, proof without inventing lived material, distance/proportion, stance/voice) plus form-specific failure modes (argument, narrative/memoir, exploratory essay, speech/persuasive, tutorial/explainer, criticism/review), and updates nonfiction AI tells to match empirical findings (impersonal compression, neutrality drift and pronoun/entity loss even on light edits, hollow concessions, formulaic openings) while dropping outdated folklore.
- **Stuck-loop detection, unblocking moves, and reviewer anti-anchoring (`story-workflow`, `writing-loop`, `story-memory/resources/story-context.md`, `reader-sim`):** adds observable stuck triggers (repeat author rejection, confirmed blind-reader misread after revision, same-axis spinning, plot convenience/bloat — not critic convergence) paired with mode switches proposed to the author (step up one level, cold redraft with normal writer brief + failure notes + keeper lines without the rejected draft, anti-modal exclusion lists for brainstorming, independent parallel takes for prose, plus single-chat fallback), centralizes anti-anchoring in `story-context.md` for both `critic` and `reader-sim`, and removes `writing-principles` from `reader-sim` (and `"simulating readers"` from `writing-principles`'s description) so blind readers stay experiential.
- **First-principles `story-planning` architecture reframe:** flattens the four nested `story-architecture/` files into two 1-hop resources (`resources/story-architecture.md` for reader-job structural levers — including suspense vs. surprise / dramatic irony and coincidence into vs. out of trouble — symptom-based diagnosis, and optional dependency graphs; `resources/outlining.md` for chapter/scene mechanics, beat briefs, practicality checks, and outline vs. discovery), and adds the coincidence-out-of-trouble check to `story-review/resources/prose-critique.md`.
- **Added `/worldbuilding` skill** (`SKILL.md` + `resources/common-knowledge.md`), replacing `story-planning/resources/brainstorming/worldbuilding.md` and wired into `muse`, `spark`, `critic`, `brainstormer`, `story-planning`, `project-setup`, and `story-memory` (kept off POV-limited `writer` and `character-sim` so callers copy only safe speaker limits). Covers three world-fact states (established, decided-but-withheld with observable traces, deliberately open), explication and values/readability contracts, concrete beliefs and constraints over bare labels, the Who-Knows-What matrix + pre-industrial sanity checks, consequence tests per departure, and lightweight offstage faction moves.
- **`action-and-blocking.md`:** keep 2D/3D landmark/elevation/sightline maps and beat-by-beat physical state tables in a linked `.context/<chapter>-blocking.md` working note rather than ephemeral chat.
- **`web-researcher` & `creative-researcher`:** wired `meridian-base`'s `web-researcher` (`0.34.3`: `deepseek`, `helium`, `terra` medium, `grok`, `sonnet`, `kimi`) into `muse` (loading `/creative-research`) and `press`, and deprecated `creative-researcher` (`model-invocable: false`).
- **Consolidated and widened fiction craft, pacing, and AI tells:**
  - `writing-principles` stays universal (fiction + nonfiction): adds the story's own accepted pages to its precedence rule, merges `failure-modes.md`, `antipatterns.md`, and `fiction.md`'s tells into one `resources/ai-tells.md` (dropping contradicted tells like "naming emotions = AI tell" and adding story-level defaults like theme debates, body+weather shorthand, settled arc endings, Claude conflict avoidance, humorlessness, and arc-level single-thread drift), and moves `research.md` out of shipped skills to repo-only `docs/research.md`.
  - `creative-writing-craft` now owns all fiction craft — one source of truth shared by `writer` and `critic` — absorbing reader reward channels, `pacing.md` (expanded with mystery/puzzle, holdings/building progression, quick-payoff failures, and training-as-reward vs. windup), and `genre/`. Broadens POV (omniscient, multi-focal, retrospective), exposition (rules, stat deltas, essayistic narrators), dialogue/emotional volume (declarations, vows, melodrama, formal speech, expressive tags), description/openings (lush prose, lists, cozy detail, slow/storyteller and returning serial openings), and comedy (knowing narrators, *boke-tsukkomi*, farce, misunderstanding, parody, callbacks) so restrained close third stays the default rather than a universal ban.
  - `story-review` now holds review method only (`SKILL.md`, `prose-critique.md`, `continuity.md`, `baseline.md`, `reader-sim-signal.md`, and `prose-critique/analyze.py`), folding the five textbook edit-level guides into `SKILL.md` and pointing focus lanes at `/creative-writing-craft` and `/writing-principles` `resources/ai-tells.md`.
  - Scoped writer briefs (`story-memory`, `story-context.md`, `prose-modes.md`, `story-workflow`, `swarm-strategies.md`) to what the POV character *or narrator* knows, and fixed `story-architecture.md` setup visibility (surprise hides setup; suspense and promised payoff show it).
- Shortened the `critic`, `writer`, and `reader-sim` descriptions; the briefing detail is in `/story-memory` `resources/story-context.md`.
- `/story-memory` § Notes on a Chapter aligns with Meridian Flow's three note primitives: inline comments (`<!-- ... -->` / `%% ... %%`) for TKs, guards, cut prose, and non-obvious beat/wording choices (staying in accepted chapters), `.context/<name>.md` working notes (one or more per chapter via `For [Chapter 1](../ch01.md)`, or folder-wide without it, linking kb pages), and margin comments for author questions.
- `story-memory` ships `resources/clean_read.py` (with `--mode prose` default to strip notes and unwrap internal `.md` links, and `--mode focus` to keep links) and `resources/comment.py` (margin comments in Meridian Flow's format), replacing `resources/local-files.md`. If your `AGENTS.md` bans inline comments in chapters or sends line-by-line reasons to a companion file, delete that rule.

## [0.14.1] - 2026-12-22

- Requires meridian-base 0.34, which has `web-researcher`. Meridian 0.43 no longer ships its own copy, so upgrade this package with it. If you also use `meridian-dev-workflow`, upgrade it to 0.36: older versions need meridian-base 0.33 or earlier.
- Claude Code plugin: agents can load `creative-writing-muse`, `kb-capture` and `qi-maintenance` again. The plugin build had hidden them from the agents that list them.

## [0.14.0] - 2026-12-22

- Writers judge how long a scene should be; nobody sets a word count unless the author asks.
- `creative-writing-craft` `prose-modes.md`: when to leave a brief inline `<!-- ... -->` note on a line's intent (a planted setup, a deliberate withholding, a beat that looks cuttable), so a later reviser doesn't cut it; projects that keep rationale in companion files say so in `AGENTS.md`. Meridian Flow strips these notes for `reader-sim` and `critic`.
- `writer` model list: adds `hy4` (new package alias in `mars.toml`) and `glm-flash` as cheap alternate takes, and its `when:` notes name known failure modes (Fable may refuse some dark briefs; GLM drifts toward reassuring endings; `glm-flash` may sidestep explicit scenes; `hy4-flash` is untested on fiction benchmarks). Based on EQ-Bench and other December 2026 writing benchmarks; other agents' lists are unchanged for lack of evidence.
- Removed the `writing-staffing` skill. How to brief `writer`, `critic`, `reader-sim`, and `character-sim` is now in each agent's `description`, which a lead reads when it spawns; `critic` and `reader-sim` also say to use another provider's model for a second read. `/story-memory` `resources/story-context.md` holds every rule on what an agent may know: it gains the vocab-entries and `/character-sim` rules for POV-limited writers, and keeps the caller's doubt out of a blind `reader-sim` brief. Fiction swarm shapes moved to `/writing-loop` `resources/swarm-strategies.md`, the skills a `subagent` needs to `/story-planning` (brainstorming, outlining) and `/creative-writing-craft` (style analysis), and the `kb-lead` brief to `/story-workflow`. If your own `AGENTS.md` or agents name `/writing-staffing`, delete the reference.
- `creative-writing-craft`: add four non-prescriptive craft resources (`withholding-and-iceberg.md`, `comedy-and-tonal-shift.md`, `dialogue.md`, `action-and-blocking.md`—incorporating ground-before-blow, state-change/measure, pause–burst–pause, and axis-consistency choreography craft), deduplicate dialogue out of `scene-construction.md` and `story-review/resources/prose-critique/voice.md`, enrich `prose-writing.md` and `scene-construction.md` with descriptive topic/stress, centering, functional-voice, and proportion levers, and expand `prose-modes.md` with `Cold Redraft` mode (synced into `writer` and `README.md`), hot cycling, optional reader-effect notes, salvage discipline, and canon fact-guard rules.
- `character-sim`, `creative-research`, `README.md`, and `AGENTS.md`: add POV-scoped slice guardrail inside `character-sim/SKILL.md`, add skill-only/no-filesystem fallbacks in `creative-research` and `nonfiction-writing`, fix `story-review/SKILL.md` `baseline.md` label, align Antigravity/Meridian Flow/nonfiction coverage and `"tell it to load"` wording across `README.md`, `AGENTS.md`, and `project-setup`, add `kb/samples/` to `kb-layout.md`, and remove stale tracking IDs and find-replace artifacts (`character-development.md`, `worldbuilding.md`).
- `writing-principles`: make `SKILL.md` domain-generic (yield-to-project rule, universal reader trust, economy, and general AI-shape tells) loaded by `press` as well as fiction agents; move fiction's five reward channels and tells to `resources/fiction.md`, add `resources/nonfiction.md`, move the six genre addenda from `creative-writing-craft/resources/genre/` into `writing-principles/resources/genre/`, centralize verified primary studies, craft texts, and URLs in on-demand `resources/research.md`, add `Linear narrative shape` and `Substitute profundity` to `resources/antipatterns.md`, and restore the misplaced rationale line in `resources/failure-modes.md`.
- `reader-sim` and `story-review`: split `reader-sim` domain lenses into `resources/fiction.md` and `resources/nonfiction.md` (and wire `reader-sim` onto `press` alongside `cold-reader`), reserve *blind* for fresh-context clean-prose reads (flagging exposed contexts as non-blind), separate curiosity hooks from skeptical snags, evaluate intended vs. observed and curiosity vs. disbelief separately in `resources/reader-sim-signal.md`, add KB-link-walking guidance to `resources/prose-critique/continuity.md`, and add Skeptical Practicality and linear-shape awareness to `resources/prose-critique/structure.md` and `resources/developmental-edit.md`.
- `story-workflow`, `writing-loop`, `creative-writing-muse`, and `nonfiction-writing`: make `muse` a proactive cowriter that shows each draft or revision for the author's call, raises problems unasked, hands long drafts and cold or POV-scoped redrafts to `writer`, and reviews its own prose within a budget: a scene or more of new prose plus a doubt anchored to a named passage triggers a blind `reader-sim` (reader doubt) or a `critic` (craft, structure, or continuity doubt), normally one of each per chapter version (a second only for a named risk the first missed or on the author's ask), one round, with revisions inside a version sharing its budget; `kb-lead` and `cold-reader` only on the author's ask; a project's instructions can narrow or widen it; extract the autonomous end-to-end chapter production loop into an opt-in `writing-loop` (`type: mode-shift`) skill in `muse.skills.available` that requires settling the plan with the author first before driving POV-scoped drafting, blind verification, step-back/`Cold Redraft`, and stopping cleanly at the taste, proportion, direction, canon, or round-limit boundary.
- `story-workflow` and `story-memory`: a decision on record (canon, a ruling, a confirmed plan) holds on the page until the author changes it but isn't frozen; `muse` proposes a change when the story argues against one, with what the record says, why it was made, what argues against it now, and what the change would touch. Author rulings are recorded with their reason so a later session can tell whether they still hold.
- Review budget: one review per stretch of work by default, where a stretch is whatever the author treats as one piece of work (a scene, a chapter draft, an evening's revisions). `muse` asks once when it's unclear and records the answer in the project's instructions. Replaces the per-chapter-version budget, its resets, and its exception for a second reviewer.
- `/writing-loop` is now a short add-on to `/story-workflow`: it settles the plan once, then runs without stopping, with the review coverage the plan sets. Everything else comes from `/story-workflow`.
- Memory rules have one home in `/story-memory`, including how to propose changing a decision on record; `/story-workflow` points there. `/story-memory` names `explorer` and `session-miner` for searches too large to do yourself.
- `reader-sim` loads `writing-principles` only on demand, so a blind reader stays a reader instead of turning critic. `spark` loads `story-workflow` and `story-memory`, so it cowrites like `muse`.
- A kb's `AGENTS.md` holds the agents' rules and the routes file names don't show; its `README.md` is the author's full index. Repository overviews in AGENTS.md files haven't helped coding agents in studies so far.
- `story-workflow`: rewritten to give each rule its reason instead of stacking conditions (show each draft because taste can't be delegated; review sparingly because each report costs the author and pulls the draft toward a committee; a blind reader because it's the only one that doesn't know what you meant). Project review limits win over the default budget. The current-state note is an index that points to where decisions live, not the record.
- `story-memory`, now loaded on every `muse` run: record a ruling on its topic's page when the author makes it, marking what they confirmed versus what is still a proposal, with their reason (the old "update the KB at milestones, not mid-brainstorm" rule is gone); write things down instead of leaving them in chat; link instead of copying, and organize pages by kind; the kb gets two front pages, `AGENTS.md` as the agents' map (where each kind of thing lives, which page to open for what, what counts as settled) and `README.md` for the author; follow the links before writing and after a ruling, then run the link check; send an `explorer` for searches too large for the lead's context and a `session-miner` for what the author said in an earlier conversation. `muse` lists `session-miner`. `writer` and `critic` now load `story-memory` only on demand, so a writer limited to what the POV character knows works from the files it was handed instead of following links to the ones left out.
- `story-planning`: the worldbuilding guide no longer waits for a finished element before recording a ruling; creative direction yields to a project that wants options without a recommendation.
- `project-setup`: git and source-tag setup moved to `resources/local-projects.md`; agents commit only when the author asks.
- `project-setup`: on local projects (Claude Code, meridian-cli, other local harnesses; not Meridian Flow or claude.ai), offer to install git with the author's OK and `git init` with a `.gitignore` for scratch and work folders, and add a Versions and Git block to `AGENTS.md` (drafts and takes as work-directory files, commits record what the author accepted and run only when they ask, `git diff --word-diff` for prose, branches only for many-file direction experiments). Offer optional source tags for planning and brainstorm notes (untagged = author, `<AI>`, `<hidden>` stripped before writer and `reader-sim` briefs, `<rejected>` with its reason; never on kb pages; tags record who proposed something, not that it's settled). `story-planning` brainstorming uses the tags when the project defines them, plain labels otherwise.
- `/writing-loop` `resources/swarm-strategies.md`: parallel writing lanes write separate work-directory files; a git worktree per lane only when lanes must edit the same repository files.
- `story-memory`: add a fiction `swarm-strategies.md` resource (now under `/writing-loop`) mapping `/swarm` shapes onto fiction, make `story-memory/resources/story-context.md` the single canonical home for POV-scoped writer slicing (closing the full-arc-outline leak) and blind `reader-sim` input rules, and isolate raw-disk comment-stripping steps behind an `On Local Files (Outside Meridian Flow)` pointer to `story-memory/resources/local-files.md`.
- `story-planning`: replace the `<AI>`/`<hidden>`/`<rejected>` XML tagging schema in `resources/brainstorming.md` with plain Markdown separation, add intended reader questions and a pre-draft practicality check to `resources/story-architecture/chapter-and-scene.md`, and add optional zoom-layered dependency graph guidance (with `/atlas` where installed) to `resources/story-architecture.md`.
- `project-setup`: reshape to mirror Meridian Flow's lightweight 5-signal onboarding (kind of work `book`/`article`/`world`/`script`, stage, experience, working style, help wanted), separate durable writer preferences from spoiler-free project `AGENTS.md`, add `resources/meridian-flow.md` (adapting to Flow's already-onboarded Spaces without re-asking answers or creating `work/`/`scratch/` folders), distinguish auto-managed scratch space in Flow/`meridian-cli` from optional `work/`/`scratch/` folders on other hosts, and end with a warm handoff into the first writing step.
- Agents and `mars.toml`: consolidate active roster from 12 → 8 (`muse`, `spark`, `press`, `writer`, `critic`, `reader-sim`, `character-sim`, `creative-researcher`) — deprecate `continuity-checker` (folded into `critic`'s continuity lane + `/shared-dao`), `style-creator` (handled directly or via `subagent` + `/creative-writing-craft`), and `brainstormer`/`outliner` (handled via `meridian-base`'s `subagent` + `/story-planning`, added to `mars.toml` and `muse.subagents`) by setting `model-invocable: false` with deprecation pointers so existing configs keep working while models stop invoking them; slim `muse` `skills.load` from 8 to 4 (`story-planning`, `creative-writing-craft`, `story-memory`, `writing-staffing` moved to `available`); fix `spark` (`kb-lead` `/story-memory` handoff, `/project-setup` detection, escalation boundary, intent-routed entry, `llm-writing` + `shared-dao` + `atlas` in `available`); wire `press` (`writing-principles` in `load`, `reader-sim` in `subagents`, `intent-modeling`/`research-web`/`ai-checker`/`md-validation`/`knowledge-layers`/`atlas` in `available`, voice-grounding in `nonfiction-writing`); keep `reader-sim` clean of `character-sim` lookup leaks; add `harness-overrides: { meridian-flow: { read: prose } }` on `reader-sim` and `critic` for automatic inline-comment stripping in Meridian Flow; add durable tier/family `when:` notes to `writer`, `critic`, and `reader-sim`; add `atlas` explicitly to `mars.toml` and document `kb/atlas/*.html` relative-path linking in `story-memory/resources/kb-layout.md`.

## [0.13.1] - 2026-12-22

- Bundles everything in meridian-base except its hooks, instead of a list of names. New here: `/first-principles`, `/zoom-out`, `/handoff`, `/correct`, `/websearch`, `/webfetch` and the `subagent` agent. `/websearch` and `/webfetch` need the `wsearch` and `wfetch` commands.
- Projects that install this package with `mars add` now get the bundled meridian-base agents and skills, such as `cold-reader` and `kb-lead`; needs Mars 0.50.6 or newer.

## [0.13.0] - 2026-12-21

- `press` and `nonfiction-writing`: add a primary nonfiction partner for articles, essays, posts, and research pieces (loading `/nonfiction-writing` and `/llm-writing`, with `explorer`, `kb-lead`, and `cold-reader` subagents) that keeps sourced research notes (with URL, print, or interview locators) separate from drafts, flags gaps, and checks argument structure before line polish.
- `spark`: expand into a complete single-chat partner (`story-planning` and `story-memory` loaded, `story-review` and `ai-checker` available, `kb-lead` subagent) handling planning, sample-cited voice matching, early voice calibration, structure-before-prose review, and kb upkeep that follows the project's own notes folder, records layout in `AGENTS.md` when missing, keeps brainstorms in the work directory, updates at milestones, and syncs or records story-time shifts cleanly.
- Surface load-bearing craft, anti-slop, planning, memory, and review principles in top-level `SKILL.md` files (`creative-writing-craft`, `writing-principles`, `story-planning`, `story-memory`, `story-review`) while keeping one canonical copy per rule.
- Add four often-missed style-analysis dimensions + "don't imitate" note, add beat-list vs word-budget checks, add austere-fable retreat and symmetrical echo-parry dialogue antipatterns/failure modes, and add paragraph-focus / naming-discipline checks to prose review.

## [0.12.12] - 2026-12-21

- Bundles meridian-base 0.33 (adds `/swarm`) and wires `/swarm` into `muse`'s `skills.available` and the `meridian-base` plugin filter.
- `creative-researcher`: note output path in agent description so callers pass target lane/report files.
- `README.md`: add "Skills Worth Trying" callout highlighting `atlas`, `ai-checker`, `grill`, `character-sim`, `reader-sim`, and `creative-research`.

## [0.12.11] - 2026-12-21

- Bundles meridian-base 0.32.1 (`/atlas` Mermaid pan/zoom viewport, Atlas theming, and optional ID/title/height outline integration).

## [0.12.10] - 2026-12-21

- Bundles meridian-base 0.32 and drops `kb-maintainer` from the `meridian-base` agent list (`kb-lead` now handles restructuring).

## [0.12.9] - 2026-12-20

- Requires meridian-base 0.31, so projects that also install meridian-dev-workflow 0.33 can sync.

## [0.12.8] - 2026-12-20

- Bundles meridian-base 0.30 (which removes the `hydrogen` alias): replaces `hydrogen` with `helium` on `creative-researcher`. Update any local config naming `hydrogen` to `helium`.

## [0.12.7] - 2026-12-16

- Bundles meridian-base 0.28.3: `/research-web` and its advice cut to essentials.

## [0.12.6] - 2026-12-16

- `creative-researcher` loads `/research-web` (from meridian-base); `/creative-research` builds on it and drops its copy of the general search rules.
- `/creative-research`: how to search for fiction: pin the year and place, use encyclopedias as a map to primary sources (found through `/research-web`'s new archives advice), practitioners for professions, and period novels for how other fiction handled the material.
- `muse`: `/llm-writing` is optional instead of preloaded.

## [0.12.5] - 2026-12-16

- Requires meridian-base 0.28, so projects that also install meridian-dev-workflow 0.29 can sync.

## [0.12.4] - 2026-12-16

- Bundles meridian-base 0.27.5: `session-miner` names no tool and returns the command that opens each passage.

## [0.12.3] - 2026-12-16

- Plugin bundles meridian-base 0.27.4.

## [0.12.2] - 2026-12-16

- `/writing-staffing` How Many: spawn an agent when it buys parallel lanes, a fresh reader or critic, or a voice that would blur in your own context.
- `/writing-staffing`: a new How Many section scales the number of agents to the work's stakes, and each lane's model now matches how hard and how important its work is, chosen from its agent's configured models.
- Dropped "settled" as a gate for what reaches the KB (`/story-workflow`, `/story-memory` and its resources, `/writing-staffing` `resources/producers.md`, `README.md`): the KB records accepted prose and the author's rulings (what holds now, updated or removed when the author changes course); drafts and trials stay in the work directory.
- Let projects keep their own KB, work-directory, vocab, instruction-file (`AGENTS.md` or existing `CLAUDE.md`) and issue layouts: `/creative-writing-muse`, `continuity-checker`, `/project-setup` (and its walkthroughs), `/story-workflow`, `/story-memory` (`kb-layout.md`, `writing-issues.md`), and `/story-planning` (`brainstorming.md`, `chapter-and-scene.md`) follow the project's own conventions first and work without git or Meridian-specific commands.
- `/story-workflow`: track session state in one current-state note in the work directory (suggested in `/story-memory` `resources/kb-layout.md`), update the kb as soon as the author accepts a page or makes a ruling, place accepted pages into the author's chapter location when allowed (asked and recorded by `/project-setup`), and clarify that the lead or `kb-lead` records style-sheet updates, baselines, and recurring issues proposed by read-only critics.
- `/story-memory`: define character state and its update rule once in `SKILL.md` (fixing the broken pointer in `/story-workflow` and deduplicating `prose-modes.md`), and return KB updates as text when working without a filesystem.
- `/story-review`: read-only critics propose style-sheet updates (`copyedit.md`), prose baselines (`baseline.md`), and writing issues (`writing-issues.md`) in their reports rather than writing files; remove the hard-coded chapter glob from `baseline.md` and the "Route 1" example from `story-context.md`.
- `/writing-staffing`: dropped the Meridian-specific fan-out command from SKILL.md, added a single-provider fan-out fallback, and added confirmed-versus-trial status to briefs (matched in `/creative-writing-craft` `prose-modes.md` and `/story-planning` `chapter-and-scene.md`).
- Moved remaining Meridian-specific work-directory and conversation-carry details out of core skills (`/project-setup`, `/story-memory`).
- Replaced arbitrary caps, counts, permission grants, and rigid sequencing rules with their underlying goals so capable models can judge: removed fixed critique-round and lane-count caps, hard `writer`-delegation and `reader-sim`/`outliner` sequencing bans, redundant permission/scripted-nudge lines, and small fixed option/file/example counts across `/story-workflow`, `/writing-staffing`, `/creative-writing-craft`, `/story-planning`, `/story-memory`, and `/story-review`.

## [0.12.1] - 2026-12-16

- Bundles meridian-base 0.27.1: `kb-lead` now mines a work item's sessions and organizes its artifacts for a reader who was in none of them.

## [0.12.0] - 2026-12-15

- Antigravity plugin in `plugin/agy/`, built by Mars 0.48: install with `agy plugin install https://github.com/haowjy/creative-writing-skills/tree/main/plugin/agy`. Agents run on the session's model, because Antigravity agent files can't name one yet.
- Requires meridian-base 0.27 and meridian-prompter 0.9.7.
- Agent model lists each cover a Claude, GPT, Google and open-weight model as automatic backups. `argon` and `argon-contributor` removed from `writer` and `muse`; `neon` added as the Google backup to every agent but `creative-researcher`, which gets `hydrogen` and `grok`; `writer` also gains `terra`. Open-weight backups now follow what fiction writers report: `glm` (GLM 5.3) for writing, critique, planning and character agents, `glm-flash` for `spark`, `kimi` for `creative-researcher`, replacing `deepseek`. `writer` falls back to `glm`, then `hy4-flash`.

## [0.11.6] - 2026-12-15

- Add `ai-checker` dependency (`>=0.1.0`) for optional static AI-cadence checks (local MELD backend); wire it into `skills.available` on `muse`, `spark`, `writer`, and `critic` plus optional pointers in `story-review` and `creative-writing-craft`.

## [0.11.5] - 2026-12-09

- Bundles meridian-base 0.26.1: `/atlas` catch-up pages rely on the starter template, with fewer layout prescriptions.

## [0.11.4] - 2026-12-09

- Bundles meridian-base 0.26: `/atlas` gains the catch-up page form, claude.ai publishing, and phone-friendly maps.

## [0.11.3] - 2026-12-08
- Bundled meridian-base skills updated to 0.25.12: core skills no longer assume the work is code.

## [0.11.2] - 2026-12-04

- Depend on `meridian-base` `>=0.25.0, <0.26.0` (upgraded `/atlas` walkthrough compiler & media scripts; removes superseded `/structured-artifact`).
- `muse`: drop removed `structured-artifact` from `skills.available` (`atlas` covers it).

## [0.11.1] - 2026-12-03

- The read-only agents `critic`, `reader-sim`, `continuity-checker`, and `character-sim` now explicitly set `write: deny` and `edit: deny`.

## [0.11.0] - 2026-12-02

- Spark reads as a lighter creative partner instead of a budget one, and gives craft feedback itself
- Remove the `setup` agent: run the `project-setup` skill directly; Meridian Flow will ship its own onboarding agent
- Rebuild plugin with Mars 0.44.0

## [0.10.0] - 2026-12-01

- Agents use one `models:` list instead of `model:` and `model-policies:`; needs Mars 0.42.0 and Meridian 0.30.0
- If your config sets `model = "x"` for an agent, the package's default is no longer kept as a backup after `x`; write `models = ["x", "..."]` to keep it.
- Depend on meridian-base 0.19

## [0.9.11] - 2026-11-22

- Name agents without @; check_refs checks skills only; bundle meridian-base 0.18.1
- Fit people who don't use Meridian; bundle meridian-base 0.18.3
- Rebuild plugin with Mars 0.39.2; bundle meridian-base 0.18.4

## [0.9.10] - 2026-11-22

- Name agents without @; check_refs checks skills only; bundle meridian-base 0.18.1
- Fit people who don't use Meridian; bundle meridian-base 0.18.3
- Rebuild plugin with Mars 0.39.2; bundle meridian-base 0.18.4

## [0.9.9] - 2026-11-21

### Changed
- `/creative-writing-craft`, `/story-planning`, `/story-review`: link nested `resources/` files directly from `SKILL.md` (1-level-deep progressive disclosure).
- `/story-memory`: trim description under 300 chars for Codex's description budget.
- `/writing-principles` `resources/failure-modes.md`: opens with the list of patterns it covers, so a partial read still sees them (#8).
- `/creative-writing-muse`: the rule for which prose passes go to `writer` moved to `/story-workflow` § Produce, beside the other lanes, so the skill claude.ai users turn on no longer describes spawning.
- README: Claude.ai, Claude Code and Cowork come first, then Codex, Cursor, OpenCode and Grok; Meridian moved to an Advanced section. The skill and agent lists match what the plugin ships, and release steps point to `AGENTS.md`.
- Bundles the meridian-base wording that no longer assumes a codebase (`/qi-layer`, `/knowledge-layers`, `/llm-writing`, `/atlas`, `explorer`, `kb-maintainer`).

## [0.9.8] - 2026-11-19

### Changed
- Agents are named in backticks without `@` (`explorer`, not `@explorer`): in Claude Code a bare `@path` in a skill or AGENTS.md loads that file. `scripts/check_refs.py` now checks skill references only; agent names are checked by hand against the include list. Bundles meridian-base 0.18.1.

## [0.9.7] - 2026-11-19

### Added
- muse can load meridian-base's `/atlas`, for maps of a story's cast, factions and plot you click down through.

### Changed
- Requires and bundles meridian-base 0.18.0.

## [0.9.6] - 2026-11-18

### Removed
- Plugin no longer ships meridian-base's `/information-hierarchy`, which meridian-base removed.

### Changed
- Requires and bundles meridian-base 0.17.0.

## [0.9.5] - 2026-11-16

### Changed
- Plugin bundles meridian-base 0.16.7 (`/intent-modeling`).

## [0.9.4] - 2026-11-16

### Changed
- Plugin bundles meridian-base 0.16.6 (`/explore-and-engage`, `/intent-modeling`, `/knowledge-layers`).

## [0.9.3] - 2026-11-16

### Changed
- Plugin bundles meridian-base 0.16.5's `/explore-and-engage`.

## [0.9.2] - 2026-11-16

### Changed
- Plugin bundles meridian-base 0.16.2's `/explore-and-engage`.

## [0.9.1] - 2026-11-16

### Changed
- Bundles meridian-base 0.16.1's `/explore-and-engage`: bring the author only what is still open and waits on them.

## [0.9.0] - 2026-11-16

### Added
- `spark`, a primary Agent: a budget creative partner with muse's posture that drafts in its own context and spawns no one (Sonnet by default, effort medium).
- `setup`, a primary Agent that runs `/project-setup` with the author, for runtimes where the author starts a chat with an Agent instead of a skill.

## [0.8.0] - 2026-11-16

### Changed
- Cleanup. Fixed contradictions: the writer's model "show, don't tell" line was the stock tell critics flag (now a character-specific behavior); copyedit lanes "fix silently" though critics can't edit (they now list corrections); praise both banned and asked for; brainstormers told to load web research they can't run (spawn `@creative-researcher` instead).
- One AI-prose catalog: `/writing-principles` `resources/antipatterns.md` now holds stock tells, syntactic templating, attractor-state fluency and emotional inflation; the critic's prose focus and `failure-modes.md` point to it.
- What reaches the kb, and where the work directory is, live in `/story-memory` `resources/kb-layout.md` (`writing-artifacts.md` merged in and deleted; a brainstorm finishing no longer "promotes" decisions). The work directory is the runtime's when it has one, else project `work/`, which project-setup creates only outside Meridian.
- Removed: the "A Chapter" retellings in the setup walkthroughs (they had drifted from `/story-workflow`), the stale Mars 0.20 and Meridian Flow lines, `citations.md` (moved to `docs/research/`), handoff lists that copied agent descriptions, duplicate voice-distinction and "state your read" lines. `/llm-writing` no longer loads into character-sim and reader-sim; continuity-checker drops `/md-validation` (it follows kb links); outliner has it available only. Fan-out names Meridian only as one runtime that reaches another provider.
- "Orchestrator" in story-memory and craft resources now says muse, your caller or the author; creative-researcher's description says what to pass and what comes back.
- Claude.ai zips skip skills that ship a CLI (`writing-sync`), which can't run there. `brainstorming.md` separates the brainstormer's report from capturing the author's ideas.
- The plugin no longer ships `correct`, `reflect` or `zoom-out`: nothing in the package names them, and `/correct` targets code-repo docs.
- muse is `mode: primary`. Without it Meridian treated muse as a subagent and hid its lead-only skills (the handoff launch, work items, notify), so a muse handoff ended at the brief's path with no command.
- Bundles `/explore-and-engage` from meridian-base: `/grill` loads it for how to ask (questions grouped by the decision each settles, each with background and a recommended answer).
- Requires meridian-base 0.16.

## [0.7.9] - 2026-11-15

### Changed
- CI tags each release after every check passes on that commit, so a failing commit no longer becomes a release. The Claude Code marketplace now installs the tagged release instead of `main`.

## [0.7.8] - 2026-11-15

### Changed
- Requires Mars 0.34.0 and writing-sync 0.2.0. Mars 0.34.0 no longer reads writing-sync 0.1.x, which was published before schema 1.

### Fixed
- CI and releases install the Mars version that built the committed plugin, so they no longer fail on a stale plugin check after the author upgrades Mars.

## [0.7.7] - 2026-11-11

### Changed
- Requires meridian-base 0.15 (`/correct` fixes causes instead of logging corrections; the corrections register is gone).

## [0.7.6] - 2026-11-11

### Changed
- `writer`: defaults to Opus (high effort) instead of Gemini 4 Argon.

## [0.7.5] - 2026-11-10

### Changed
- `story-workflow`: when the author hasn't settled a term or direction, ask them until it is (`/grill`, available to `muse`).
- `story-memory`: a settled creative choice goes on its topic page with its reason; a rejected alternative only with what ruled it out.
- `writing-principles`: explaining and resolving helps in conversation and does the reader's work in fiction; the failure modes follow from that.
- `story-review` prose critique: shows the writer what a reader would hit; a strong section may get a brief note.

## [0.7.4] - 2026-11-09

### Changed
- `story-workflow`: muse briefs `kb-lead` with what settled and the files that show it, not the author's decisions quoted with their hedges, and marks a trial as a trial. Quoted lines got written into the kb as rulings.

## [0.7.3] - 2026-11-07

### Changed
- Every agent now runs with full access and never prompts for approval, matching meridian-dev-workflow. The shell is no longer limited to a short list of commands, and `critic`, `continuity-checker`, `character-sim` and `reader-sim` are no longer read-only. Agents still can't run `git revert`, `git checkout --`, `git restore`, `git reset --hard` or `git clean`, so the author's manuscript can't be reverted. The review agents' instructions still tell them to diagnose rather than rewrite.

### Fixed
- `muse` no longer starts in Claude's manual permission mode, where it asked before every shell command outside its short list.
- Syncing the package no longer warns that four agents lose shell restrictions on `.claude`.
- Removed the Fable entries from six agents' `model-policies`. They were never fallbacks and changed no setting, so they only made it look as though those agents run on Fable. `-m fable` still works.
- `writing-staffing` puts the default first: lanes on different angles run on their agents' default models. Fan-out (the same question on two model families) is defined once, says that a family is a provider, so Opus and Fable are one family, and runs through `meridian spawn -m` because the harness's own agent tool reaches only its own provider.

## [0.7.2] - 2026-11-06

### Changed
- Renamed the fiction research agent from `web-researcher` to `creative-researcher`, so it no longer clashes with `meridian-dev-workflow`'s `web-researcher`. Call `@creative-researcher` instead.
- `creative-researcher` can now use bash.

## [0.7.1] - 2026-11-06

### Changed
- Requires meridian-base 0.14, so the package resolves alongside current meridian-dev-workflow. The plugin picks up its updated shared skills.
- Building and releasing now needs Mars 0.26.2 or newer.

## [0.7.0] - 2026-10-28

### Added
- `story-workflow` skill: the lifecycle of story work with an author, from reading their intent through direction, drafting, critique, the verdict, knowledge capture and presenting. Plans mark which parts the author confirmed and which are provisional, and critique stops after two completed critique/revise rounds per chapter, when the author decides.
- `writing-staffing` resources `producers.md` and `reviewers.md` hold the per-agent dispatch entries.
- The AI-prose antipatterns catalog is `writing-principles` `resources/antipatterns.md` (moved from `story-review`), so writers and critics reach it from the skill both load. It lists negation pairs ("It wasn't anger. It was something quieter."), and every prose mode checks a draft against the catalog before handing it back.

### Changed
- `creative-writing-muse` is the muse's method everywhere, rewritten to the solo-dev shape: the muse talks, plans, and drafts itself and spawns what needs a context of its own (critique lanes, continuity, reader-sim, research, alternate takes, `@kb-lead`). It no longer assumes there are no subagents, and states its read of each pass in one line instead of answering six self-prompt questions (#8.5).
- The `muse` agent loads `creative-writing-muse`, `story-workflow`, `creative-writing-craft` and `story-memory`, and its body keeps only the job, the verdict it owns, the `@kb-lead` hand-off and the report, so Meridian, plugin and skills-only users run one copy of the method (#10.3). It can spawn `@explorer`, which `grill-with-docs` uses; `@editor` is gone from its subagents.
- `@kb-lead` stays the knowledge-capture hand-off: muse spawns it when a chapter, revision or ruling settles and work will pause, with the author's decisions quoted with their hedges; without subagents, muse applies `story-memory` itself (#10.4).
- `@critic` runs one lane, a focus area or an edit level, and absorbs the editor's holistic pass as the editorial-review lane.
- `@writer` and `@critic` no longer load `llm-writing`; `writing-principles` no longer tells agents to load it. Muse, brainstormer, character-sim, reader-sim, style-creator and story-memory's reference writing keep it.
- `writing-staffing` says to tell an agent which skills to load and which files to pass, instead of "attach", which only Meridian has (#11). It is now model-invocable, so a skills-only session with subagents can load it, and the files each agent needs live in `story-memory` `resources/story-context.md`.
- Agent bodies hold only the job, boundaries, engagement and report; their method moved into the skills they load: brainstorm report shape into `brainstorming.md`, what an outline beat carries into `chapter-and-scene.md` § Writing an Outline, continuity's decision and vocabulary checks into `continuity.md`, the "errors cluster in the middle" check into `prose-critique.md`, and style files without samples into `style-analysis.md`.
- `story-planning` `resources/creative-direction.md` no longer hands chapter drafting off by default; who drafts is `creative-writing-muse`'s call.
- Delegation in `story-workflow` and `creative-writing-muse` turns on whether this package's agents can be spawned, not on whether the harness has subagents, so a Codex or OpenCode session with native subagents but no package agents runs each lane itself.
- `reader-sim` reports through the reward channels `writing-principles` defines instead of restating them.
- Agent and skill descriptions open with when to use them and say what to pass and what comes back (`brainstormer`, `critic`, `outliner`, `writer`, `continuity-checker`, `muse`, `character-sim`, `reader-sim`, `creative-writing-craft`).
- Releases use `mars version` (Mars 0.20.6+), which also promotes this changelog; CI pins Mars 0.20.6.

### Removed
- **Breaking:** the `editor` agent. Spawn `@critic` with the edit level (editorial review for the holistic pass, or developmental, line edit, copyedit, proofreading); the method stays in `story-review` `resources/editorial-review.md`.
- **Breaking:** the `creative-writing-modes` skill. Its modes are `creative-writing-craft` `resources/prose-modes.md`; load `creative-writing-craft` instead.
- `story-memory` `resources/story-reference-writing/reference-modes.md`, folded into `resources/story-reference-writing.md`.
- The uncompiled `agents/character-sim.author-variant`.
- `scripts/release.sh`, which only existed to build the plugin twice around mars-agents#239.
- Tracked `.claude/` and `.codex/` files: stale copies of meridian-base hooks that no settings file registered, the `/bs`, `/write`, `/kb` and `/critique` commands (they named skills that no longer exist), and personal permission settings. Both directories are now ignored, so `mars sync` and `mars version` run in the repo.

### Fixed
- `prose-critique.md` and `baseline.md` give the real path to the metrics script, `<skill folder>/resources/prose-critique/analyze.py`, run from the project, and say `python3` runs it; the script names a missing input file instead of printing only its usage line (#8.1).
- `brainstorming/worldbuilding.md` points to `story-memory`'s reference writing instead of a `wiki-docs` skill that does not exist, and `scene-construction.md` sends sentence rhythm to `resources/prose-writing.md` instead of its own skill (#10.6).
- Resource files no longer carry skill frontmatter (`name:`, `model-invocable:`) left from when they were skills.

## [0.6.1] - 2026-10-27

### Fixed
- The release build leaves `plugin/` matching a fresh `mars build plugin`, so the tag's CI check and GitHub Release run.

## [0.6.0] - 2026-10-27

### Changed
- Requires meridian-base >=0.13.0 (schema 1).
- Agent and skill definitions use Mars schema 1; requires Mars >=0.20.0 and Meridian >=0.15.0 (meridian-cli on Mars 0.20).
- The plugin ships the closure of what its files reference, not just this package's agents. The `meridian-base` include filter now also carries the delegates `explorer`, `session-miner`, `kb-lead`, `kb-maintainer`, and `cold-reader`, and the skills `grill`, `correct`, `qi-maintenance`, and `shared-workspace`: 16 agents and 28 skills, up from 11 and 24. A skill naming an item outside the filter used to ship a reference to nothing.
- `scripts/check_refs.py` lists every `@agent` and `/skill` in the built Claude tree that does not resolve to a shipped item; CI and the pre-commit hook run it after the rebuild, replacing the reference lint `scripts/sync_cw_skills.py` used to do.
- The Claude/plugin distribution is generated by `mars build plugin` into `plugin/`, replacing the hand-maintained `cw/` tree. An include filter on the `meridian-base` dependency keeps meridian-base's operational agents, skills, and the `context-autosync` hook out; it now also carries Cursor and OpenCode trees.
- `project-setup` is a source skill again: user-invoked (agents do not call it) and shipped in the plugin, with one setup-and-walkthrough resource per environment (meridian-cli, Claude Code, claude.ai/Desktop/Cowork, Codex/Cursor/OpenCode/Grok).
- The README's Quick Start leads with running `project-setup` once, with the command for each environment.
- **Breaking:** the marketplace is named `creative-writing-skills` instead of `cw`. Existing users add the marketplace again, then install `creative-writing-skills@creative-writing-skills`.
- `scripts/create_skill_zips.py` packages `plugin/claude/skills`, and `scripts/release.sh` rebuilds `plugin/` at the new version inside the release commit.

### Removed
- `cw/` and `scripts/sync_cw_skills.py`, replaced by the Mars plugin build. The Claude plugin manifest and marketplace catalogs are now generated files.
- The hand-adapted plugin copies of `writing-staffing`, `grill-with-docs`, `shared-dao`, `md-validation`, `zoom-out`, `kb-management`, and `project-setup`, along with the lint that kept meridian-cli commands and environment variables out. The plugin ships the source skills as Mars lowers them; `bootstrap/project-setup` still runs the automatic meridian-cli first-session setup, and `kb-management`'s kb layout guidance moved into `story-memory` as `resources/kb-layout.md`.

### Fixed
- `bootstrap/project-setup` points at the `project-setup` skill and its meridian-cli walkthrough instead of repeating the interview, so setup questions and file steps have one source.

## [0.5.19] - 2026-10-25

### Changed
- Requires Meridian >=0.14.5 and accepts meridian-base 0.12, which moved Meridian's own skills into Meridian.
- Writing agents and staffing guidance name portable coordination capabilities instead of Meridian CLI commands, flags, and environment-specific model aliases.
- Regenerated the `cw/` distribution from the portable source prompts and meridian-base 0.12.
- Story-context guidance names the capability to read past sessions instead of a package skill.

### Fixed
- Delegation guidance consistently says to attach skills, pass files, and carry a prior run while preserving the pass-versus-point-to-location distinction.
- Story-context guidance distinguishes the current author conversation from a prior run when carrying unwritten intent.

## [0.5.18] - 2026-10-25

### Changed
- Requires Meridian >=0.14.0 and Mars >=0.18.0 for portable network policies.
- `@web-researcher`'s regenerated Claude.ai/plugin mirror retains the source profile's Bash denial.

## [0.5.17] - 2026-10-25

### Changed
- Requires Meridian >=0.13.0 for platform-owned Meridian command permissions.
- Agents rely on Meridian's platform grants for read-only and declared-subagent commands instead of repeating them in tool rules; the web researcher no longer grants unrelated write-capable Meridian commands.

## [0.5.16] - 2026-10-23

### Fixed
- Claude plugin: rebuilt with current Mars, which reads a tools list as grants only, so agents no longer carry tool allowlists; `disallowed-tools` (Edit and Write on the read-only agents) still applies. Agents use Claude's real tool names (`NotebookEdit`, `AskUserQuestion`) and current Bash patterns. This also fixes the writing agents' old lists, which left out `Read`, and lets muse reach its subagents.
- Claude plugin: knowledge-layers picks up meridian-base 0.11.15 (invariants vs current choices, link to the work's own docs).

## [0.5.15] - 2026-10-23

### Changed
- writer defaults to `argon` (Gemini 4 Argon, through OpenCode) and falls back to Opus, then Sonnet, when it can't be routed. `argon-contributor`, a free endpoint that may train on your text, is explicit-only. Sol and DeepSeek are no longer writer backups.
- muse can run on `argon` when you ask for it (`-m argon`); it is never an automatic fallback.
- Requires meridian-base 0.11.15 or a later 0.11 release, which defines the `argon` aliases.

## [0.5.14] - 2026-10-18

### Changed
- No agent falls back to Fable (`no-fallback: true` on brainstormer, character-sim, critic, editor, muse, reader-sim, style-creator, writer); Fable is escalation only, still selectable explicitly.

## [0.5.13] - 2026-10-18

### Changed
- Project conventions live in `AGENTS.md`, not `CLAUDE.md`: `project-setup` writes `AGENTS.md`, and `kb-management`, `grill-with-docs`, `shared-dao` and `/kb` read it. Claude Code reads `AGENTS.md` itself, so setup no longer writes a `@AGENTS.md` mirror.

## [0.5.12] - 2026-10-15

### Changed
- Writing agents default to `opus` (Opus 5.5) instead of `opus46`. Dropped `opus46[1m]` and `opus48` fallbacks. `sonnet5` → `sonnet` (`@outliner` and `@continuity-checker` default to it). `@web-researcher`: undefined `deepseekflash` folded into `deepseek`.

## [0.5.11] - 2026-10-08

### Fixed
- Corrected story-planning resource paths in both the source skill and the generated `cw/` distribution.

### Changed
- `structured-artifact` in `cw/` is now generated from the `meridian-base` release instead of hand-maintained, and `information-hierarchy` picks up the revised `meridian-base` version. The minimum `meridian-base` dependency is now `>=0.10.16`.
- Refreshed generated Claude agent model mappings against the current dependency aliases.

## [0.5.10] - 2026-09-17

## [0.5.10] - 2026-09-17

### Added
- Depend on `haowjy/writing-sync` for the `writing-sync` skill.

### Changed
- Character prose now requires character state (history, circumstances, current knowledge) alongside style. Contradictions are written and flagged; wiki updates wait for the author.

## [0.5.9] - 2026-08-08

### Changed
- Aligned agent model policies by cognitive role: `sol` for creative judgment, `terra` for structured synthesis, and `luna` for mechanical research; removed active `gptmini` usage and retained `deepseekflash` only for cheap information gathering.
- Distinguished same-prompt, cross-model fan-out from parallel focus lanes in writing staffing and critique guidance.
- Refreshed the generated `cw/` distribution against the current Mars dependency output.

## [0.5.8] - 2026-07-29

## [0.5.7] - 2026-07-28

## [0.5.6] - 2026-07-09

### Changed
- Bump meridian-base dependency to `>=0.8.0, <0.9.0`.

## [0.5.5] - 2026-07-04

## [0.5.4] - 2026-07-04

## [0.5.3] - 2026-07-04

## [0.5.2] - 2026-06-29

## [0.5.1] - 2026-06-29

## [0.5.0] - 2026-06-29

### Changed
- Preserved writing-craft, reader-interest, and book-editor research notes under `docs/research/` so source links survive beyond the active work directory.
- Added an `editor` agent for holistic third-party editorial memos and expanded `story-review` with editorial, developmental edit, line edit, copyedit, and proofreading resources.
- Added curiosity / prediction reward to `writing-principles` as an explicit reader-reward channel, with citations for curiosity and information-gap theory.
- Promoted `creative-writing-muse` to a generated, skills-only single-agent muse mode; the `muse` agents now own Product Lead-style routing, specialist prompt-crafting, synthesis, and author-facing communication directly.
- Reworked `scripts/sync_cw_skills.py` to build a temporary Mars consumer and copy selected `.claude/skills` output into `cw/skills`, while keeping cw-adapted skills manual.
- Collapsed the public writing skill surface into clustered skills: `creative-writing-modes`, `creative-writing-craft`, `story-planning`, `story-review`, `story-memory`, `reader-sim`, and `character-sim`; production writing stays routed through the single `writer` agent.
- Updated `llm-writing` for intentional human-facing writing and moved the cw copy to the generated Mars-lowered skill set now that the updated `meridian-base` release is available.
- Added native Mars targets for `.claude`, `.cursor`, `.codex`, and `.opencode` with `agent_emission = "always"` so harness-native agent artifacts can be generated.

### Removed
- Removed `bard`, `revision-writer`, `bridge-writer`, and `lore-keeper`; their production and knowledge-routing responsibilities are consolidated into `writer`, `muse`, `chronicler`, and staffing skills.
- Removed the old `cw-muse` skill in favor of `creative-writing-muse`.

## [0.4.0] - 2026-06-21

### Added
- 5 new skills extracted from agent bodies: `character-voice`, `reader-experience`, `fact-extraction`, `production-drafting`, `creative-direction`. Methodology now lives in skills; agent bodies are thin wrappers.

### Changed
- All 14 agent descriptions rewritten as when/why selection signals (no spawn commands, no internal mechanics, no agent cross-references).
- 8 skill descriptions tightened (removed filler, agent-specific references, internal mechanics).
- `muse`, `bard`, `character-sim`, `reader-sim`, `chronicler`: agent bodies thinned to load extracted skills.

## [0.3.13] - 2026-06-17

## [0.3.12] - 2026-06-14

### Changed
- `lore-keeper`, `chronicler`, `muse` agents: `kb-conventions` → `knowledge-layers`.
- `writing-artifacts` skill, `docs/architecture.md`, and `scripts/sync_cw_skills.py` lint regex updated for the rename.

## [0.3.11] - 2026-06-13

### Fixed
- `cw/.claude-plugin/plugin.json`: added the plugin manifest. Without it, adding the marketplace from GitHub (Cowork / claude.ai) failed with "No manifest found in directory" — Claude Code auto-discovers components locally without a manifest, but the marketplace add path validates the plugin and rejects it when the manifest is missing. `version` is omitted so the plugin tracks the git commit SHA.
- All agents: remove invalid `tools:` deny rules (`cron`, `notifications`, `plan_mode`, `worktree`) — no matching tools in harness.

### Added
- CI/release: `claude plugins validate cw` step, validating the cw plugin manifest plus every agent/skill component file. The existing `claude plugins validate .claude-plugin/marketplace.json` only checks the marketplace schema, not the plugin itself — which is how the missing manifest slipped through.

### Changed
- README: documented the marketplace-add flow (Customize → Plugins → + → Add marketplace) for Cowork and claude.ai, with manual `.skill` upload kept as the skills-only fallback; clarified that agents run in Cowork but are grayed out in plain claude.ai chat. Compatibility table updated.
- `marketplace.json`: bumped catalog `metadata.version` 0.2.0 → 0.3.10.
- AGENTS.md: documented the plugin manifest requirement and the new validation gate.

## [0.3.10] - 2026-06-06

### Changed
- Lore-keeper: reordered model fallback to prefer `gpt` over `sonnet`.

## [0.3.9] - 2026-06-06

### Added
- `cw/skills/cw-muse`: session-lead skill for Claude.ai, where there are no subagents. Stands in for the muse agent — brainstorms, drafts, critiques, revises, and maintains the kb in one conversation, driving the craft skills by switching stance. Restores the entry-point role the removed `cw-router` served.
- `scripts/sync_cw_skills.py`: syncs the generalizable cw skills from canonical `skills/` (body + resources, Claude frontmatter) and lints the cw tree for drift, leaked Meridian vocab, and dangling skill/agent refs. `--apply` to sync, default to check. Wired into CI as a drift gate.

### Changed
- README: Claude.ai install now documents activating `cw-muse` as the entry point.
- CI/release workflows: dropped the stale `cw/cw-router/SKILL.md` frontmatter check; added the cw sync check.

## [0.3.8] - 2026-06-06

### Added
- cw skills `intent-modeling` and `grill-with-docs`, adapted from meridian-base and genericized for the flattened plugin. Wired into `muse` (both) and `brainstormer` (intent-modeling).

### Changed
- cw skills now carry the same content body as canonical instead of ad-hoc condensed copies. The 8 pure-craft skills (brainstorming, prose-critique, prose-writing, scene-construction, story-architecture, style-analysis, writing-issues, writing-principles) are exact mirrors of source, with their `resources/` restored and re-linked (brainstorming 4, prose-critique 8, story-architecture 3, writing-principles 2).
- cw `story-context`: restored the "Choose the Right Mechanism" and "Cross-Phase Context" guidance, genericized for the Agent-tool model (no `-f`/`--from`/spawn-id mechanics).
- cw `llm-writing`: synced to current meridian-base canonical.

## [0.3.7] - 2026-06-06

### Changed
- Resynced the `cw/` Claude.ai/plugin distribution with source — it was last synced before the 0.3.5–0.3.6 agent skill changes and had drifted on frontmatter vocab and skill lists.
- cw skill frontmatter normalized to Claude vocab: added `name` to all 15 skills; removed Mars-only `type` and `model-invocable`.
- cw agents `muse`, `style-creator`: removed Mars-only `effort` field.
- cw agents `critic`, `character-sim`: added `llm-writing` skill (`writing-principles` depends on it).
- cw workers `writer`, `bridge-writer`, `revision-writer`, `brainstormer`: removed `story-context`; `brainstormer` gains `writing-artifacts` (was wrongly omitted).
- README: Claude.ai install now links to the latest GitHub Release; build-from-source kept as a fallback note.

## [0.3.6] - 2026-06-05

### Changed
- Bumped meridian-base dep from `>=0.4.7` to `>=0.7.0` — picks up skill consolidations (decision-log, agent-management, meridian-work-coordination folded into work-artifacts).
- Model assignments aligned with cognitive role: muse `deepseek` -> `opus` (interactive primary), critic `deepseek` -> `gpt` (adversarial reasoning), bard `deepseek` -> `gpt55` (production execution), chronicler `gptmini` -> `deepseekflash` (cheap extraction).
- Muse: 14 always-loaded skills -> 6 load + 6 available. Principles and spawn stay loaded; brainstorming, shared-dao, grill-with-docs load on demand.
- Bard: 9 skills -> 4 load + 3 available. Same progressive loading split.
- Lore-keeper: 16 skills -> 5 load + 9 available. Routing reference skills load on demand. Removed @code-mirror reference (not in package, use @kb-writer).
- Continuity-checker: added read/rg/cat/find tools (body requires file navigation but tools didn't permit it).
- Critic: added read/rg tools, added llm-writing (writing-principles requires it).
- Character-sim: added llm-writing (writing-principles requires it).
- Workers (writer, revision-writer, bridge-writer, brainstormer): removed story-context from skills — caller-side guidance wastes context on voice-sensitive agents.
- `brainstorming`, `writing-issues`: set `model-invocable: true` (now in available lists, need loading mechanism).
- `writing-staffing`: updated convergence logging ref (decision-log -> work directory).
- `writing-staffing/resources/researchers.md`: muse does web research directly, not via @web-researcher.
- Removed tracked `mars.lock`; lock is generated local state and ignored.

### Removed
- `agent: deny` and `task: deny` from all agent tool lists — handled by `deny_headless_harnesses` now.

### Fixed
- Removed stale base skill refs: `agent-management`, `decision-log`, `meridian-work-coordination` replaced with `work-artifacts` on bard and lore-keeper.
- Muse: `approval: yolo` → `approval: never` (deprecated alias).
- Chronicler: "before committing" -> "before reporting".
- Outliner description grammar fix.
- `meridian-prompter` URL: `meridian-flow` → `haowjy` (canonical).

## [0.3.5] - 2026-05-23

### Added
- Shared vocabulary discipline: muse, lore-keeper, bard, chronicler, and continuity-checker now load or apply `shared-dao` patterns for canonical story terms.
- `cw/skills/shared-dao`: Claude Code vocabulary skill for story terms, aliases, and ambiguity resolution.

### Changed
- Muse now grounds recommendations in existing vocab/context, uses focused discovery before vocabulary decisions, and records settled terminology before production handoff.
- Lore-keeper now follows a kb-lead-style coordination loop for story knowledge layers, routing, coverage review, and structural health.
- Chronicler now reports candidate terminology separately from settled vocab updates instead of canonizing terms from chapter usage.
- Project setup and story context now include `vocab.md` scaffolding and vocab handoff guidance.

## [0.3.4] - 2026-05-17

## [0.3.3] - 2026-05-16

## [0.3.2] - 2026-05-16

## [0.3.1] - 2026-05-16

## [0.3.0] - 2026-05-15

### Changed
- All agents: removed `fanout:` from profile frontmatter. Fallback candidates now declared via `model-policies` list order, matching mars-agents profile schema.

## [0.2.1] - 2026-05-11

## [0.2.0] - 2026-05-11

## [0.1.5] - 2026-05-11

### Changed
- `mars.toml`: meridian-base pin relaxed from exact `v0.3.0` to `>=0.3.0, <0.4.0`. Lets consumers pick up meridian-base patch releases (including `qi-layer` skill in v0.3.10) without re-tagging creative-writing-skills.

## [0.1.4] - 2026-05-09

### Added
- `writing-principles`: economy section: every element does more than one thing, economy as counter-discipline to LLM completeness pull. Uses rhetorical questions (experimental, see README).
- `cw/skills/llm-writing`: LLM writing awareness skill for Claude Code plugin: behavioral pulls, conversational mode leaking.
- `cw/` agents: `llm-writing` added to muse, writer, revision-writer, bridge-writer, brainstormer, reader-sim, chronicler, style-creator.

### Changed
- All skills: added `type:` field (`principle` for writing-principles, `reference` for all others) for ordered injection consistency with meridian-base.
- Bumped meridian-base to v0.3.0.

## [0.1.3] - 2026-05-08

## [0.1.2] - 2026-05-03

### Changed
- Skill schema: migrated from `invocation: explicit/implicit` to `model-invocable: false` / removed. Some skills previously marked explicit are now model-discoverable. `invocation: implicit` skills had field removed (both booleans default true).
- Bumped meridian-base to v0.2.4.

### Added
- Claude Code plugin under `cw/`: full translation of all 12 agents and 12 skills for flat subagent hierarchy (no `meridian spawn`, no env vars). Muse absorbs bard's drafting loop and lore-keeper's KB dispatch.
- `cw/skills/project-setup`: user-invocable-only skill for guided project setup in Claude Code (creates CLAUDE.md, kb/ structure, optional style analysis).
- `.claude-plugin/marketplace.json`: marketplace named `cw` with all plugin paths under `cw/agents/` and `cw/skills/`.
- Cowork installation path in README (same plugin format as Claude Code).
- Claude.ai installation path in README (upload `.skill` zips generated by `scripts/create_skill_zips.py`).

### Changed
- `muse`: removed Edit/Write from disallowed-tools, added to tools list.
- `muse`: added reader-sim routing for quick experiential reads on pivotal scenes.
- `bard`: added character-sim routing for voice exploration mid-production.
- `writing-artifacts` skill: added shared workspace section: agents read current file state, treat disk as authority, surface conflicts, respect author's direct edits.
- `docs/architecture.md`: rebuilt all 4 mermaid diagrams and skill reuse table for current agent/skill roster.
- `scripts/create_skill_zips.py`: removed stale `cw/cw-router` references.
- README: rewritten installation section (Mars, Claude Code, Cowork, Claude.ai). Added Cowork column to compatibility table.

### Removed
- `wiki-docs` skill: superseded by kb-conventions from meridian-base.
- `cw-router` skill: stale routing guide referencing deleted agents and skills.

## [0.1.1] - 2026-05-03

### Changed
- Bumped meridian-base dep to v0.2.2.
- Removed deprecated `.agents` target.

## [0.1.0] - 2026-05-03

### Added
- `bard` agent: production drafting lead (ghost writer). Mode-switches through agents for write/critique/revise loops. Manages parallel drafts and competing takes for pivotal passages.
- `revision-writer` agent: surgical revision from critique findings. Preserves voice while fixing specific issues.
- `bridge-writer` agent: connective prose: transitions, time compression, bridging passages between pivotal scenes.
- `muse` agent: author-facing orchestrator. Intent capture, creative synthesis, routing. Replaces `story-orchestrator`.
- `lore-keeper` agent: kb maintenance orchestrator. Dispatches chronicler, kb-maintainer, kb-writer. Replaces `knowledge-orchestrator`.
- `scene-construction` skill: beat-level craft: scene entry, dialogue, pacing, transitions. Separated from prose-writing.
- `style-analysis` skill: methodology for analyzing prose and producing style reference files. Extracted from style-creator agent body.
- `bootstrap/project-setup`: guided creation of project `AGENTS.md`. Asks about the project, suggests kb structure, collects writing samples for style analysis.
- `model-policies` and `fanout` on all agents: per-model effort tuning and multi-provider support. Every agent works for OpenAI-only and Claude-only users.
- `gpt55` and `opus47` model aliases in mars.toml.

### Changed
- Agent design overhaul: agents carry stance, skills carry methodology. Removed procedural methodology from agent bodies, added skill callouts instead.
- Positive framing throughout: replaced "what not to do" sections with "what to do." Kept negative framing only for bright-line prohibitions.
- Removed role identity ("You are a...") from all agents per PRISM research.
- `writer`: rewritten as generative prose stance. Description routes to @revision-writer and @bridge-writer for other writing modes.
- `style-creator`: methodology extracted to `style-analysis` skill, agent body reduced to stance (~20 lines).
- `critic`: default model opus → sonnet (cost-efficient for 3-5 critic fan-outs). Opus available via fanout for final-pass.
- `reader-sim`: rewritten. Added reader questions. Set model to opus.
- `brainstormer`: removed interactive mode reference, cleaned agent workflow leakage.
- `chronicler`: added `kb-conventions` skill, rewritten opener.
- `character-sim`: fixed handoff (chronicler → lore-keeper), added `story-context` skill.
- `continuity-checker`: fixed overclaimed "full project" coverage → "provided canon."
- `outliner`: removed contrast framing and "what you do not do" section.
- `prose-writing` skill: rewritten around immersion patterns: psychic distance, free indirect discourse, sentence rhythm. Scene-level content moved to `scene-construction`.
- `writing-principles` skill: replaced "How to Write" craft checklist with routing to prose-writing and scene-construction.
- `writing-artifacts` skill: stripped to essentials: work layout + pointers to kb-conventions and AGENTS.md. KB structure deferred to bootstrap. Bare `kb/` and `work/` shorthand replaced with env vars.
- `writing-staffing` skill: decoupled from named agent roster. Body teaches principles, resources hold agent catalogs.
- `brainstorming` skill: fixed provenance (all report sections tagged `<AI>`), removed agent workflow leakage, file placement defers to writing-artifacts.
- `prose-critique` skill: "err toward calling it out" → "only flag issues you can tie to a concrete reader cost."
- `story-architecture` skill: dropped "not prescriptive" disclaimer: owns its opinions.
- `story-context` skill: stripped spawn command examples, kept judgment guidance.
- All skills: migrated to canonical `invocation: explicit` (from legacy `disable-model-invocation`/`allow_implicit_invocation`). Three safety-net skills set to `invocation: implicit`: writing-principles, story-context, writing-artifacts.
- All agents: removed hardcoded `kb/` and `work/` paths from descriptions and bodies.
- `mars.toml`: pinned `opus` to 4.6 (4.7 literal instruction-following hurts creative work). Renamed `mini` → `gptmini`. Added `default_effort` to all aliases. Removed `haiku` (prefer gptmini for cost).
- Bumped `meridian-base` dependency to `v0.2.1`.

### Removed
- `draft-orchestrator`: replaced by `bard`.
- `story-orchestrator`: replaced by `muse`.
- `knowledge-orchestrator`: replaced by `lore-keeper`.
- `explorer`, `researcher`, `session-miner`, `wiki-editor`, `graph-maintainer`: consolidated into base package agents.
- `orchestrate` skill: coordination methodology moved to agent bodies and writing-staffing.
- `story-decisions` skill: decisions handled by `decision-log` from meridian-base.

## [0.0.15] - 2026-05-01

### Changed
- 3 orchestrators (`story-orchestrator`, `draft-orchestrator`, `knowledge-orchestrator`): scoped Bash tool allowlists to `meridian spawn/work/context/session` + read commands. Unrestricted `Bash` on coordinator-altitude agents created escape hatches that undermined the delegation model.
- `explorer`, `continuity-checker`: added `Bash(meridian kg *)` to tool allowlists: bodies referenced `meridian kg graph` but scoped tools didn't permit it.
- `draft-orchestrator`: added explicit `reader-sim` dispatch (post-convergence experiential pass) and `continuity-checker` dispatch (deep cross-project checks). Previously only documented in README/architecture but not operationalized in the orchestrator prompt.
- `draft-orchestrator`: now promotes recurring critic findings to `kb/issues/`: critics are read-only and report as spawn output.
- `reader-sim`: removed file-writing instructions (agent is read-only, reports as spawn output). Trimmed four-channel restatement to reference loaded `writing-principles` skill.
- `writing-artifacts`: fixed ownership table: critics report findings as spawn output, `draft-orchestrator` promotes to `kb/issues/`. `work/critique-reports/` written by draft-orchestrator synthesis, not critics directly.
- `docs/architecture.md`: replaced stale `knowledge-graph`/`mermaid` with `md-validation` in skill dependency diagram. Fixed `character-sim` model (sonnet, not unset). Updated artifact flow for read-only critics. Updated skill reuse summary.
- `README.md`: fixed skill count (12, not 13), updated skill table (removed deleted `prose-analysis`/`knowledge-graph`/`python-tool-runner`, added `writing-issues`/`orchestrate`), fixed project layout to match `writing-artifacts` conventions, updated draft loop diagram for reader-sim as post-convergence pass.

## [0.0.14] - 2026-05-01

### Changed
- 7 agents (`graph-maintainer`, `chronicler`, `wiki-editor`, `explorer`, `outliner`, `continuity-checker`, `knowledge-orchestrator`): replaced `knowledge-graph` and `mermaid` skills with `md-validation` from meridian-base. Agent bodies now reference `meridian kg graph`, `meridian kg check`, `meridian mermaid check` instead of bundled scripts.

### Removed
- `knowledge-graph` skill: superseded by `meridian kg` (link topology tree, broken link checks). The bundled `graph.py` script is no longer needed.
- `mermaid` skill: superseded by `meridian mermaid check` + `md-validation` skill from meridian-base. The bundled `check_mermaid.py` script is no longer needed.
- `meridian-cli` from all agent skill lists (skill deleted from meridian-base). Body references in `explorer` and `session-miner` updated to use `meridian session` CLI commands directly.

## [0.0.9] - 2026-04-22

### Added
- `orchestrate` skill: shared coordination model for orchestrators (delegation discipline, convergence loops, critique synthesis with reader reward channels, artifact persistence)
- `mermaid` skill: diagram syntax reference for structure-producing agents
- `docs/architecture.md`: mermaid diagrams for spawn hierarchy, skill dependencies, model routing, and artifact flow
- `AGENTS.md`: agent guidance for working with this repository
- Model aliases in `mars.toml`: opus, sonnet, haiku, mini, codex, gpt with provider/harness routing
- Mechanical prose analysis bundled into `prose-critique` as optional tooling (analyze.py, antipatterns.md, baseline.md)

### Changed
- All 17 agents: tightened `tools:` and `disallowed-tools:` to match dev-workflow discipline: orchestrators get `Bash(meridian spawn *)`, workers get scoped tools, read-only agents get specific allowlists, destructive git ops blocked everywhere
- All 3 orchestrators now load `orchestrate` skill; removed duplicated delegation boilerplate and critic synthesis methodology from agent bodies
- Story-orchestrator: trimmed skills list from 10 to 8, removed inline reader reward channel triage (now in orchestrate skill)
- Shell scripts (graph.sh, analyze.sh) replaced with Python equivalents (graph.py, analyze.py)
- `story-context` updated to use `meridian context kb` / `meridian context work` path resolution
- `writing-artifacts` layout and promotion rules refined
- Various skill content improvements across brainstorming, knowledge-graph, story-decisions, wiki-docs, writing-issues, writing-staffing resources

### Removed
- `prose-analysis` skill: resources moved to `prose-critique` as optional mechanical analysis
- Shell scripts: `graph.sh`, `analyze.sh`: replaced by Python versions
