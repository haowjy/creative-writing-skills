# creative-writing-skills

Agents and skills for fiction and nonfiction writing: `muse` is the orchestrated
fiction lead, `spark` is the lightweight single-chat fiction partner, `press` is
the nonfiction partner, and specialist agents handle drafting, critique, blind
reader simulation, character simulation, research, and KB capture. The same
source ships via **Mars** (Meridian's package/build manager) to meridian-cli
and Meridian Flow, as plugins for Claude Code, Cowork, Codex, Cursor, OpenCode,
Grok, and Antigravity, and as Claude.ai `.skill` zips on each GitHub Release.
Codex, OpenCode, and Claude.ai chat get skills without agents.

## Rules

- **Write method into skills, not agent bodies.** `creative-writing-muse` and
  `story-workflow` hold how `muse` works; agent bodies hold only the job,
  boundaries, and handoff contract. Behavior trapped in an agent body never
  reaches skill-only hosts (Claude.ai, Codex, OpenCode).
- **Write how to brief an agent into its `description`,** which a lead reads
  when it spawns, in about three sentences: when to spawn it, what to pass, what
  comes back. The detail of what to pass, and what each agent may know, has one home, `skills/story-memory/resources/story-context.md`;
  descriptions point there. `kb-lead` belongs to `meridian-base`, so its fiction
  brief is in `/story-workflow` § Record Accepted Work and Present.
- **Meridian Flow overrides & model aliases.** Agent `models:` lists use
  Meridian model aliases (resolved via `meridian mars models aliases`).
  `critic` and `reader-sim` declare `harness-overrides: { meridian-flow: { read: prose } }`
  so Meridian Flow strips inline `<!-- ... -->` and `%% ... %%` drafting
  comments automatically on read; Mars preserves this key without lowering it
  to CLI harnesses.
- **`plugin/` and the root catalogs are Mars output.** `meridian mars build plugin`
  writes `plugin/`, `.claude-plugin/`, `.cursor-plugin/` and `package.json` from the
  source and the published dependency graph; commit them with the source change that
  caused them. CI rebuilds with the `mars-agents` version pinned in
  `.github/workflows/ci.yml` and fails on any diff, so a hand edit, a stale tree, or a
  tree built by a different Mars version fails it.
- **Take all of meridian-base except its hooks.** `exclude` on `[dependencies.meridian-base]`
  in `mars.toml` names the hooks, which would act on a user's whole harness. When
  meridian-base adds a hook, add its name there; `scripts/check_refs.py` fails if the built
  plugin ships any hook.
- **Destination sync and AI checking come from their own dependencies (`writing-sync`, `ai-checker`).** Don't vendor their skills here.
- **Project setup has one interview.** `skills/project-setup` is
  `model-invocable: false` (users start it, agents never do); its resources hold
  one walkthrough per environment and `SKILL.md` loads exactly one.
  `bootstrap/project-setup/BOOTSTRAP.md`, meridian-cli's first-run document,
  only names the skill and the meridian-cli walkthrough.
- **Core skills stay free of `scripts/` dirs.** `scripts/create_skill_zips.py`
  excludes any skill containing a `scripts/` directory from Claude.ai `.skill`
  zips; put shell-only helpers in a separate dependency skill (like
  `ai-checker` or `writing-sync`) or under `resources/` when optional.
- **`/writing-principles` Economy ends on a question on purpose** ("What's the
  reader already doing for you?"). It is an untested hypothesis on whether a
  question triggers a better self-check than a statement; keep it until a
  side-by-side comparison settles it.

## Commands

```bash
meridian mars build plugin                         # rebuild plugin/ and the catalogs
meridian mars check                                # package, frontmatter, stale plugin output
python3 scripts/check_refs.py                      # every skill reference in plugin/claude resolves
claude plugins validate plugin/claude              # plugin manifest and components
claude plugins validate .claude-plugin/marketplace.json
python3 scripts/create_skill_zips.py               # Claude.ai zips/*.skill (CI does this on release)
python3 scripts/create_plugin_zip.py               # single zips/creative-writing-skills-plugin.zip (CI does this on release)
meridian -C "$PWD" mars version patch --push --no-tag   # release: bump, rebuild, commit, push; CI tags
git config core.hooksPath .githooks                # once per clone: run these checks at commit
```

Rebuild, then run `check_refs.py`, after any edit that names a skill: it fails when a
shipped file names a skill the plugin does not ship. It can't see agent names, which are
plain backticked words, so check by hand that a new one exists here or in meridian-base. The pre-commit
hook skips its Mars checks when bare `mars` isn't on PATH.

## Releasing

`mars version patch --push --no-tag` (minor when the scope warrants it)
promotes `[Unreleased]`, rebuilds `plugin/` so the marketplace `ref` names the
new version, commits and pushes the branch, and makes no tag. When bumping
`meridian-base` across a minor version, release the local dev-tool dependency
`meridian-prompter` (`[local-dependencies]` in `mars.toml`) first if it shares
the `meridian-base` version range, and run `meridian -C "$PWD" mars upgrade`
before `mars version`, because `mars version` validates against `mars.lock`.
`.github/workflows/release.yml` runs on that push: when `mars.toml`'s version
has no GitHub Release yet (and any existing tag points at the pushed commit),
it runs `ci.yml`, then `scripts/check_release.sh` (version parity and changelog
section), tags the commit if untagged, and creates the GitHub Release with the
`.skill` zips and that changelog section.

Because idempotency is keyed on the GitHub Release, a failed run before or
after tagging retries on the next push or `workflow_dispatch`, and forgetting
`--no-tag` still publishes the GitHub Release instead of silently skipping it.

## Watching (Unverified Behavioral Checks)

Items below await real-task verification; remove an item once real sessions
confirm it holds reliably.

- **Projects with external KBs or custom layouts (`/creative-writing-muse`, `critic` continuity lane, `/project-setup`, `/story-planning`).** Verify that `muse` recognizes an external or custom-path KB as set up instead of suggesting `project-setup`, `critic` on continuity reads the project's KB and vocab pages, and outlines/brainstorms/issues land where the project keeps them.
- **Muse proactive-cowriter default & opt-in `/writing-loop` (`muse.md`, `/story-workflow`, `/writing-loop`).** Verify that `muse` shows each draft or revision and waits for the author's call, raises problems unasked, and reviews its own prose only on a scene or more of new prose plus a doubt it can name (reader doubt: blind `reader-sim`; craft, structure, or continuity doubt: `critic`; one review per stretch of work by default, the stretch being whatever the author treats as one piece of work (asked once and recorded when unclear), a second in the same stretch only on the author's ask; no `kb-lead` or `cold-reader` unless asked), including on fast/literal models like `deepseek-flash` (watch for the trigger firing on every draft), records each ruling on its topic's page as it's made (not only in the state note or chat) and follows the kb links it touches, still hands long drafts to `writer` without asking, and once the author confirms a `/writing-loop` plan, runs the loop without stopping to ask between steps.
- **Pacing and style-range rules (`/creative-writing-craft` `resources/pacing.md`, `resources/pov-and-prose.md`, `resources/dialogue.md`, `resources/comedy-and-tone.md`, `/writing-principles` `resources/ai-tells.md`).** Verify that `critic` names the story's contract from its accepted pages before flagging POV, pacing, exposition, emotional volume, or comedy; doesn't ask a quiet chapter for plot or flag deliberate omniscience, retrospective hindsight, earned declarations, or explicit comic retorts (*tsukkomi*/footnotes); still faults generic/repetitive quiet chapters, stalling plot chapters, and unattributable thoughts; that `writer` doesn't slip a threat into a quiet scene or swap a named emotion for a stock body reaction + matching weather; and that running `critic` on accepted chapters produces low false flags. Research sources live in repo-only `docs/research.md`.
- **Worldbuilding & cultural/socioeconomic priors (`/worldbuilding`, `resources/common-knowledge.md`).** Verify that `muse`/`spark` confirm explication and values contracts and record them in `AGENTS.md` or style files, keep established / decided-but-withheld (with observable traces in spoiler-marked pages) / deliberately open states apart without filling blanks into canon, populate `common-knowledge.md` with concrete beliefs and links to character pages rather than bare class labels or duplicated character state, copy relevant speaker limits beside scene briefs without giving POV-limited writers the full page, and catch knowledge/diction leaks in `critic` without flagging articulate villagers or demanding a dissenter per scene.
- **KB capture discipline (`kb-lead`, `/story-memory`).** Verify that accepted prose and author rulings update the KB cleanly while brainstorms, drafts, and trial directions stay in the work directory (never hardening into canon).
- **`critic` editorial review & cross-project continuity.** Verify that editorial reviews read the full draft first, lead with an overall diagnosis ordered by reader cost without writing replacement prose, and cross-project continuity passes walk KB links with `/shared-dao`.
- **`writer` and `critic` without `/llm-writing`.** `/llm-writing` was intentionally omitted from `writer` and `critic` to avoid over-smoothing fiction voice into expository prose; watch for negation pairs and summary endings staying absent without losing readability.
- **Brief wording in agent descriptions ("tell it to load", not "attach").** Verify that Meridian runs still attach/load the named skills on spawns and Claude Code subagents load them from the brief wording.
- **`spark` primary runs.** Verify that `spark` handles planning, voice matching, drafting, separate-pass review, and story-note upkeep (spawning `kb-lead` loading `/story-memory` for multi-page milestones), detects uninitialized projects, and escalates only when web research, blind reader simulation, fresh-context redrafts, or multi-pass specialist critique are needed.
- **`press` primary runs.** Verify that `press` loads `/writing-principles` (`resources/nonfiction.md`) alongside `/nonfiction-writing` and `/llm-writing`, sets the five nonfiction levers from the reader's job rather than defaulting to thesis-first articles, never invents witnessed scenes or quotes, preserves the writer's stance/pronouns on edits, uses `/research-web` and `/ai-checker` when appropriate, and uses `cold-reader` vs. blind `reader-sim` appropriately (without passing prior scores or verdicts).
- **Stuck-loop detection & anti-anchoring (`/story-workflow`, `/writing-loop`, `/story-memory` `story-context.md`, `reader-sim`).** Verify that `muse`/`spark` propose switching mode to the author (step up a level, cold redraft via `story-context.md` § Between Passes without the rejected draft, or ban obvious defaults / run independent parallel takes) on repeat rejection or a confirmed blind-reader misread after revision rather than looping on critic nitpicks, respect the stretch review budget and loop round limits, leave prior scores/verdicts out of fresh `critic` and `reader-sim` briefs, and keep `reader-sim` purely experiential without `writing-principles`.
- **`/arc-loop` (experimental) multi-chapter runs.** Verify that `muse` gets author confirmation on contracts and lanes before explicitly loading `/swarm` for pre-production fan-out, spawns `kb-lead` at natural breaks as grill/pilot answers settle rulings, builds work-dir `/atlas` maps at Blueprint sign-off and final audit, stops cleanly at the mandatory Chapter 1 voice pilot gate, drafts Chapters 2 onward fast (1 `writer` pass per chapter, POV-clean briefs with pilot anchor + prior chapter, logging retcons forward instead of backtracking to redraft early chapters), runs lightweight 3–5 chapter continuity checkpoints, and delivers a clear whole-arc audit + author decision map.
- **Higher-agency `writer` ownership (`agents/writer.md`, `prose-modes.md`).** Verify that `writer` makes bold structural fixes inside a draft (cuts, reordering, entry/exit shifts, fresh rewrites) instead of timid band-aids, respects surgical/line-polish briefs when asked, keeps settled canon intact, and reports brief/character-logic conflicts with concrete recommendations instead of forcing dead prose.
- **Slimmed always-loaded core (`story-workflow`, `story-memory`).** Verify that `muse`/`spark` reliably open `story-workflow/resources/review-and-stuck.md` before reviews or when stuck, `story-workflow/resources/swarm-strategies.md` when swarming, and `story-memory/resources/chapter-notes.md` before running `clean_read.py` / `comment.py`.
- **`/ai-checker` usage.** Verify agents treat `/ai-checker` as leads to inspect (not scores to chase into `austere-fable retreat`) and skip cleanly when no local shell or detector is installed.
