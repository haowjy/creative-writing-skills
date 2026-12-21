# creative-writing-skills

Agents and skills for writing fiction: `muse` is the author's creative partner, and
specialist agents draft, critique, simulate readers and keep the story's KB. The same
source ships to meridian-cli and Claude Code projects through `mars add`, as a plugin for
Claude Code, Codex, Cursor and OpenCode, and as Claude.ai skill zips on each GitHub
Release. Codex, OpenCode and Claude.ai users get the skills but no agents.

## Rules

- **Write muse's method into the skills.** `creative-writing-muse` and `story-workflow`
  are the only copy of how muse works; the `muse` agent body holds only its job, the
  verdict it owns, and that the author has the final say. Behavior written into the
  agent body never reaches the users who get skills but no agents. The split mirrors
  meridian-dev-workflow's `/solo-dev` and `/dev-workflow`, so a lesson from one package
  has an obvious home in the other.
- **`plugin/` and the root catalogs are Mars output.** `meridian mars build plugin`
  writes `plugin/`, `.claude-plugin/`, `.cursor-plugin/` and `package.json` from the
  source and the published dependency graph; commit them with the source change that
  caused them. CI rebuilds with the `mars-agents` version pinned in
  `.github/workflows/ci.yml` and fails on any diff, so a hand edit, a stale tree, or a
  tree built by a different Mars version fails it.
- **Widen the dependency filters deliberately.** The `agents` and `skills` lists on
  `[dependencies.meridian-base]` in `mars.toml` hold every meridian-base item the shipped
  prose names, and each item they add is surface plugin users see. Keep include mode:
  it is what keeps meridian-base's `context-autosync` hook out of the plugin.
- **Destination sync and AI checking come from their own dependencies (`writing-sync`, `ai-checker`).** Don't vendor their skills here.
- **Project setup has one interview.** `skills/project-setup` is
  `model-invocable: false` (users start it, agents never do); its resources hold one
  walkthrough per environment and `SKILL.md` loads exactly one.
  `bootstrap/project-setup`, meridian-cli's first-run document, only names the skill
  and the walkthrough to follow.
- **`/writing-principles` Economy ends on a question on purpose** ("What's the reader
  already doing for you?"). It's an experiment: whether a question sets off a self-check
  that the same point as a statement doesn't. Nothing has tested it yet, so keep the
  question until a comparison on the same brief shows the statement does as well.

## Commands

```bash
meridian mars build plugin                         # rebuild plugin/ and the catalogs
meridian mars check                                # package, frontmatter, stale plugin output
python3 scripts/check_refs.py                      # every skill reference in plugin/claude resolves
claude plugins validate plugin/claude              # plugin manifest and components
claude plugins validate .claude-plugin/marketplace.json
python3 scripts/create_skill_zips.py               # Claude.ai zips/*.skill (CI does this on release)
meridian -C "$PWD" mars version patch --push --no-tag   # release: bump, rebuild, commit, push; CI tags
git config core.hooksPath .githooks                # once per clone: run these checks at commit
```

Rebuild, then run `check_refs.py`, after any edit that names a skill: it fails when
the dependency filters drop a skill a shipped file names. It can't see agent names, which
are plain backticked words, so when a shipped file names a new agent, add it to the
`agents` include list in `mars.toml` yourself. The pre-commit
hook skips its Mars checks when bare `mars` isn't on PATH.

## Releasing

`mars version patch --push --no-tag` (minor when the scope warrants it) promotes
`[Unreleased]`, rebuilds `plugin/` so the marketplace `ref` names the new version,
commits and pushes the branch, and makes no tag. When bumping `meridian-base` across a
minor version, release `meridian-prompter` first (declared under `[local-dependencies]`)
and run `meridian -C "$PWD" mars upgrade` before `mars version`, because `mars version`
validates against the locked versions in `mars.lock`. `.github/workflows/release.yml` runs
on that push: when `mars.toml`'s version has no GitHub Release yet (and any existing tag
points at the pushed commit), it runs `ci.yml`, then `scripts/check_release.sh` (the
version in every file, the `## [V]` changelog section), tags the commit if untagged, and
creates the GitHub Release with the `.skill` zips and that changelog section. Mars users,
the zips and the Claude Code marketplace all serve that one tagged commit. Marketplace
installs from `main` point at `v$VERSION` for the ~1 minute before CI creates the tag
(accepted as part of gated tagging).

Because idempotency is keyed on the GitHub Release, a failed run before or after tagging
retries on the next push or `workflow_dispatch`, and forgetting `--no-tag` still publishes
the GitHub Release instead of silently skipping it.
`../AGENTS.md` still tags locally for the other packages, which have no CI.

## Watching

- **Projects with external KBs or custom layouts (`/creative-writing-muse`, `continuity-checker`, `/project-setup`, `/story-planning`).** On the next runs in a project whose KB lives outside the repo (e.g., `meridian context kb`) or that keeps its own chapter-plan / issue / vocab paths: `muse` recognizes the project as set up instead of suggesting `/project-setup`, `continuity-checker` reads the project's KB and vocab pages, and outlines/brainstorms/issues land where the project keeps them.
- **Muse runs the lifecycle from `/story-workflow`.** On the next muse
  sessions, and the next claude.ai or Codex sessions with
  `creative-writing-muse` on: it states its read in a line instead of a
  question list; it drafts in its own context and spawns `writer` only for
  an alternate take, an author-asked polish pass, or a very long draft; every
  plan marks confirmed versus provisional parts; after two critique rounds on
  a chapter it presents the open concerns and lets the author decide.
- **`kb-lead` briefs name what settled.** When a chapter or ruling
  settles, muse spawns `kb-lead` with what settled and the files that show
  it, and a trial direction lands in the kb as a trial, not canon (#10). If
  trials still harden, story-memory needs the three kinds of story knowledge
  #10.1 proposes.
- **`critic` covers editorial review.** Asked for an editorial review, a
  critic reads the whole draft before writing,
  leads with the overall diagnosis, orders notes by reader cost, and writes
  no replacement prose. Callers name a focus area or an edit level; a critic
  with neither says which lane it chose.
- **Writer and critic without `/llm-writing`.** Writer drafts and line
  polish avoid the negation pairs and summary endings `antipatterns.md`
  lists, and the writer's report stays readable. If drafts show more
  explanatory smoothing than before, compare a run with `/llm-writing` back
  on the same brief before restoring it.
- **Staffing says "tell it to load", not "attach" (#11).** Meridian muse runs
  still get the named skills onto the spawn, and Claude Code subagents load
  them when the brief names them.
- **`spark` is a primary.** On its first real runs: spark handles planning, voice matching, drafting, basic review, and story-note upkeep in one conversation (spawning `kb-lead` at milestones when needed) without telling the writer to switch to `muse` for story notes or review.
- **`press` is a primary for nonfiction.** On its first real runs: press clarifies reader and thesis, keeps URL-cited source notes separate from drafts, flags unsupported claims or gaps instead of smoothing over them, and checks argument structure before line polish, loading `/nonfiction-writing` and `/llm-writing`.
- **`/ai-checker` in `creative-writing-skills`.** On the first local `muse` / `spark` / `writer` / `critic` runs: agents load `/ai-checker` only on polish/critique passes or when asked, skip cleanly when uninstalled in subagents or Meridian Flow, and report re-reading findings rather than bare scores.
