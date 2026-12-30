# creative-writing-skills

Agents and skills for fiction and nonfiction writing: `muse` is the delegating
fiction lead, `spark` is the solo-drafting fiction partner, `press` is
the nonfiction partner, and specialist agents handle drafting, critique, blind
reader simulation, character simulation, research, and KB capture. The same
source ships via **Mars** (Meridian's package/build manager) to meridian-cli
and Meridian Flow, as plugins for Claude Code, Codex, Cursor, OpenCode,
Grok, and Antigravity, as Claude.ai `.skill` zips on each GitHub Release, and as a
no-scripts edition (`plugin/claude-no-scripts/`) in Claude's plugin directory.
Codex's native plugin and Claude.ai chat get skills without agents (OpenCode's plugin registers agents via `index.mjs`; Codex gets `.codex/agents/` via Mars).

## Rules

- **Write method into skills, not agent bodies.** `muse`, `spark`, `press`, and
  `story-workflow` hold how the leads work (with Mars `skills:` and `subagents:`
  cascades pulling companions into both agents and `/skill` chats); agent bodies
  hold only the job, boundaries, and handoff contract. Behavior trapped in an
  agent body never reaches skill-only hosts (Claude.ai, Codex native plugin).
- **State every method as the default way of working.** Say when in the work it
  happens ("once the author is happy with the draft"), never that it waits for a
  request ("when the brief asks", "optional", "you may"): the author doesn't know
  to ask, so the method never runs. Keep a condition where it protects something:
  the author's approval, spending, file ownership, or author-only commands such
  as `/writing-loop`. A new method adds no new stop for the author: do the work,
  show what changed, and let them take it back.
- **Write how to brief an agent into its `description`,** which a lead reads
  when it spawns, in about three sentences: when to spawn it, what to pass, what
  comes back. The detail of what to pass, and what each agent may know, has one home, `skills/story-memory/resources/story-context.md`;
  descriptions point there. `sweeper` and `web-researcher` come from
  `meridian-base`; their fiction skills and prose-chapter boundary are wired via
  `[package.agents.*]` in `mars.toml` rather than repeating per-spawn
  boilerplate in `/story-workflow`.
- **Model names (`opus`, `neon`) and their descriptions come from [meridian-base-models](https://github.com/haowjy/meridian-base-models)**,
  through meridian-base. Add a model or change its description there (`../meridian-base-models/AGENTS.md`), never
  in a `[models]` table here.
- **Blind agents.** `reader-sim` and `character-sim` declare `standing-context: false`, so
  neither meridian-cli nor Meridian Flow gives them the project's standing orders,
  `AGENTS.md` files, or the current work's name, goal and status, any of which can carry
  the author's intent or a twist. They also set `harness-overrides.meridian-flow.read:
  prose`, which strips inline comments and internal KB links from chapters, outlines and
  pitches. `critic` keeps both defaults so it sees iceberg outlines, fragile-line guards,
  and intent vs. execution. Mars writes neither key into CLI harness files or plugins.
- **`plugin/` (except `claude-no-scripts/`) and the root catalogs are Mars output.** `meridian mars build plugin`
  writes `plugin/`, `.claude-plugin/`, `.cursor-plugin/` and `package.json` from the
  source and the published dependency graph. `mars version` rebuilds and commits them, so
  between releases they hold the last release; leave them out of a PR, whose CI checks a
  fresh build. The release fails if they differ from what the Mars version recorded in
  `plugin/.mars-plugin.json` builds.
- **`plugin/claude-no-scripts/` is the no-scripts edition for Claude's plugin directory,** built by
  `scripts/build_claude_no_scripts.py` from `plugin/claude` and `editions/claude-no-scripts/`
  (`editions/claude-no-scripts/AGENTS.md`). Mars replaces all of `plugin/` and deletes it, so run
  the script after every `mars build plugin`. Leave it out of a PR like the rest of `plugin/`. A PR that rewrites a passage listed in
  `editions/claude-no-scripts/edition.toml`, or names a skill it leaves out, updates that
  file; run the build to see.
- **Take all of meridian-base except its hooks and `zoom-out`.** `exclude` on `[dependencies.meridian-base]`
  in `mars.toml` names the hooks (which would act on a user's whole harness) and `zoom-out`, which nothing here uses. When
  meridian-base adds a hook, add its name there; `scripts/check_refs.py` fails if the built
  plugin ships any hook.
- **AI checking comes from its own dependency (`ai-checker`).** Don't vendor its skill here.
- **Project setup runs one walkthrough per environment.** `skills/project-setup` is
  `model-invocable: false` (users start it, agents never do); its resources hold
  one walkthrough per environment and `SKILL.md` loads exactly one.
  `bootstrap/project-setup/BOOTSTRAP.md`, meridian-cli's first-run document,
  only names the skill and the meridian-cli walkthrough.
- **`/writing-principles` Economy ends on a question on purpose** ("What's the
  reader already doing for you?"). It is an untested hypothesis on whether a
  question triggers a better self-check than a statement; keep it until a
  side-by-side comparison settles it.
- **Chapter `.context/` notes first, beat-level inline comments, and entity/context cross-linking are intentionally prescriptive**
  (`skills/iceberg-theory/SKILL.md`, `skills/story-workflow/SKILL.md`,
  `skills/writing-loop/SKILL.md`, `skills/story-planning/resources/outlining.md`).
  Do not loosen them back to "comment only when non-obvious" at the beat level:
  pacing drags get caught before prose is written, and both the author and later
  models always see the chapter and beat intent, deliberate omissions, setups/payoffs, relied-on canon,
  and fragile-wording guards across sessions and revisions. Keep the boundary
  where it sits: terse surface outlines in `.context/` (`For [Chapter N]` below
  `# Title`, stopping at scene beats), top-of-chapter plus per-beat comments
  from the first draft on, paragraph comments only on load-bearing paragraphs
  (non-obvious setups/payoffs, deliberate omissions, outside facts, or fragile wording that must
  survive revision — not every routine paragraph), first-mention entity links in
  prose with note/structural links inside comments, and secrets/future twists
  (stated or linked) in `.context/` secret notes only. Prescribe where comments
  go and what they're for, never their wording or layout: agents copy a set
  format line by line and produce unreadable notes.

## Commands

```bash
meridian -C "$PWD" mars build plugin               # rebuild plugin/ and the catalogs
meridian -C "$PWD" mars check                      # package, frontmatter, stale plugin output
python3 scripts/check_refs.py                      # every skill reference in plugin/claude resolves
claude plugins validate plugin/claude              # plugin manifest and components
claude plugins validate .claude-plugin/marketplace.json
python3 scripts/create_skill_zips.py               # Claude.ai zips/*.skill (CI does this on release)
python3 scripts/create_plugin_zip.py               # single zips/creative-writing-skills-plugin.zip (CI does this on release)
python3 scripts/build_claude_no_scripts.py         # then plugin/claude-no-scripts/, which Mars just deleted; fails on a directory rule
claude plugins validate plugin/claude-no-scripts --profile directory --strict
```

Release:

```bash
python3 ../meridian-base/.github/scripts/compile_changelog.py   # write [Unreleased] from the merged PRs
meridian -C "$PWD" mars version patch --no-tag                  # bump, rebuild plugin/, commit
python3 scripts/build_claude_no_scripts.py && git add plugin/claude-no-scripts && git commit --amend --no-edit
git push                                                        # CI checks both, tags, releases
```

Rebuild, then run `check_refs.py`, after any edit that names a skill: it fails when a
shipped file names a skill the plugin does not ship. It can't see agent names, which are
plain backticked words, so check by hand that a new one exists here or in meridian-base.

## Releasing

Compile the changelog from the merged PRs with meridian-base's
`compile_changelog.py`, then run `meridian -C "$PWD" mars version patch --no-tag` (or `minor` when
the scope warrants it; `-C "$PWD"` targets this package directory when running
from another workspace). It promotes `[Unreleased]`, rebuilds `plugin/` so the
marketplace `ref` names the new version, commits, and makes no tag. Then build
`plugin/claude-no-scripts/`, which that rebuild deleted, amend the release commit, and push: `mars version` can't
build it, and `--push` would publish a release without `plugin/claude-no-scripts/`, which
the release's checks refuse. When bumping `meridian-base` across a minor version, release the
dev-tool dependency `meridian-prompter` (listed under `[local-dependencies]` in
`mars.toml`) first via its own `mars version` release if it pins an older
`meridian-base` range—otherwise `mars upgrade` hits a dependency conflict—then
run `meridian -C "$PWD" mars upgrade` before `mars version`, because `mars
version` validates against `mars.lock`. `.github/workflows/release.yml` runs on
that push: when `mars.toml`'s version has no GitHub Release yet (and any
existing tag points at the pushed commit), it runs `ci.yml` (which, for a release, also fails when `plugin/` differs from a
fresh build), then
`scripts/check_release.sh` (version parity and changelog section), tags the
commit if untagged, and creates the GitHub Release with `creative-writing-skills-plugin.zip`,
the `.skill` zips, and that changelog section.

Because idempotency is keyed on the GitHub Release, a failed run before or
after tagging retries on the next push or `workflow_dispatch`. Pass `--no-tag`
so `mars version` doesn't tag the pre-amend commit; if you forgot it, delete the
local tag (`git tag -d v<version>`) before amending and pushing, or `release.yml`
will skip a tag pointing at an earlier commit.

## Watching (Unverified Behavioral Checks)

Unverified behavioral checks live in [docs/watching.md](docs/watching.md);
remove an item once real sessions confirm it holds reliably.
