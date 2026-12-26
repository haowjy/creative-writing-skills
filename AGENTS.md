# creative-writing-skills

Agents and skills for fiction and nonfiction writing: `muse` is the delegating
fiction lead, `spark` is the solo-drafting fiction partner, `press` is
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
  descriptions point there. `kb-lead` belongs to `meridian-base`, so its fiction
  brief is in `/story-workflow` § Record and Present.
- **Model names (`opus`, `neon`) and their descriptions come from [meridian-base-models](https://github.com/haowjy/meridian-base-models)**,
  through meridian-base. Add a model or change its description there (`../meridian-base-models/AGENTS.md`), never
  in a `[models]` table here.
- **Meridian Flow overrides.** `reader-sim` declares `harness-overrides: { meridian-flow: { read: prose, load-agents-md: false } }`
  (stripping inline comments and internal KB links for blind reads, and skipping
  auto-loaded `AGENTS.md` files once Flow reads the key), `character-sim` declares
  `harness-overrides: { meridian-flow: { load-agents-md: false } }`
  (keeping author preferences and project meta-rules out of in-character runs
  once Flow reads the key), and `critic` declares
  `harness-overrides: { meridian-flow: { read: focus } }`
  (stripping inline comments while keeping internal KB links visible for continuity
  reviews); Mars preserves this key without emitting it into CLI harness
  configs.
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
- **Project setup runs one walkthrough per environment.** `skills/project-setup` is
  `model-invocable: false` (users start it, agents never do); its resources hold
  one walkthrough per environment and `SKILL.md` loads exactly one.
  `bootstrap/project-setup/BOOTSTRAP.md`, meridian-cli's first-run document,
  only names the skill and the meridian-cli walkthrough.
- **`/writing-principles` Economy ends on a question on purpose** ("What's the
  reader already doing for you?"). It is an untested hypothesis on whether a
  question triggers a better self-check than a statement; keep it until a
  side-by-side comparison settles it.
- **Chapter `.context/` notes first, beat and paragraph inline comments, and entity/context cross-linking are intentionally prescriptive**
  (`skills/story-workflow/SKILL.md`, `skills/writing-loop/SKILL.md`,
  `skills/creative-writing-craft/resources/prose-modes.md`,
  `skills/story-memory/resources/chapter-notes.md`,
  `skills/story-planning/resources/outlining.md`). Do not loosen them back to
  "comment only when non-obvious": the point is that pacing drags get caught in
  the chapter's `.context/` beat note (or beat-comment skeleton) before prose is
  written, and both the author and later models always see the original intent
  behind every beat — which outline beat it serves, what it sets up or pays off,
  what entities and kb/canon it relies on, and what fragile wording it protects
  — instead of losing those reasons across sessions and revisions. Keep the
  boundary where it sits: chapter `.context/` beat note first (with
  `For [Chapter N]` in the first body paragraph below `# Title`), top-of-chapter
  header comment under `# Title`, one comment above each beat (letting prose
  discovery win within confirmed beats and updating comments + fragile-line
  guards afterward; an exploratory pass may add its beat comments right after
  drafting), one comment above each paragraph from the first draft on (the
  author reads them to follow the choices while deciding whether they like the
  chapter, so don't hold them back until it's settled), higher-level
  entities always linked on first mention in prose (unless revealing an unrevealed
  identity) with structural/note links inside comments, and secret/future-twist
  links kept in `.context/` notes so POV-limited writers never see them. Prescribe where
  comments go and what they're for, never their wording or layout: agents fill
  in a set format line by line, and the author can't read the result.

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

Run `meridian -C "$PWD" mars version patch --push --no-tag` (or `minor` when
the scope warrants it; `-C "$PWD"` targets this package directory when running
from another workspace). It promotes `[Unreleased]`, rebuilds `plugin/` so the
marketplace `ref` names the new version, commits and pushes the branch, and
makes no tag. When bumping `meridian-base` across a minor version, release the
dev-tool dependency `meridian-prompter` (listed under `[local-dependencies]` in
`mars.toml`) first via its own `mars version` release if it pins an older
`meridian-base` range—otherwise `mars upgrade` hits a dependency conflict—then
run `meridian -C "$PWD" mars upgrade` before `mars version`, because `mars
version` validates against `mars.lock`. `.github/workflows/release.yml` runs on
that push: when `mars.toml`'s version has no GitHub Release yet (and any
existing tag points at the pushed commit), it runs `ci.yml`, then
`scripts/check_release.sh` (version parity and changelog section), tags the
commit if untagged, and creates the GitHub Release with `creative-writing-skills-plugin.zip`,
the `.skill` zips, and that changelog section.

Because idempotency is keyed on the GitHub Release, a failed run before or
after tagging retries on the next push or `workflow_dispatch`, and forgetting
`--no-tag` still publishes the GitHub Release instead of silently skipping it.

## Watching (Unverified Behavioral Checks)

Unverified behavioral checks live in [docs/watching.md](docs/watching.md);
remove an item once real sessions confirm it holds reliably.
