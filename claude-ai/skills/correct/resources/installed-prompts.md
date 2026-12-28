# Diagnosing an Installed Prompt Package

Open this resource when the cause sits in a shared skill or agent installed
from a package rather than in the project's own files.

## 1. Find the True Source Repository

A bundled skill or agent (for example, a base skill shipped inside a larger
workflow plugin) belongs to its original source package, not the wrapper that
installed it. Trace the item to its true source before drafting an issue.

- **Mars-managed project (`mars.toml` / `mars.lock`):**
  1. Run `meridian mars why <item>` (or `mars why <item>`) to get the providing
     **package name** only.
  2. Look up `[dependencies.<package>]` in `mars.lock` for the installed
     **version, repository URL, and commit**. Read `mars.lock`, not only
     `mars.toml` (transitive dependencies appear in `mars.lock`), and take the
     version from `mars.lock` rather than `why` (`why` can show the older
     version where that item last changed). Note if the package was upgraded
     after the failing session.

- **Plugin install without Mars:**
  1. Locate the harness's installed plugin folder.
  2. Check `.mars-provenance.json` at the plugin root first. When present, look
     up `skills/<name>` or `agents/<name>` under `items`, then that package
     under `packages` for its version, repository URL, and commit.
  3. Otherwise read `repository` or `homepage` from the plugin manifest (or the
     harness's marketplace registry). In that wrapper repository,
     `plugin/.mars-plugin.json` lists bundled dependencies with version and
     commit and `mars.lock` has their URLs — check which dependency owns the
     item instead of filing against the wrapper repo by mistake.

## 2. Customize Locally Now (Without Forking the Package)

Recommend the lightest override that fixes the behavior while the upstream
change is pending:

- **Override a rule in `AGENTS.md` (works in every harness):** add a concise,
  specific rule to the project's `AGENTS.md` (or `CLAUDE.md`), or user/machine
  `AGENTS.md` for a cross-project rule. Well-behaved reusable skills yield to
  those instructions, and upstream updates keep arriving untouched.
- **Adjust one agent in Mars without copying it:** add an `[agents.<name>]`
  overlay in `mars.toml`, `mars.local.toml`, or your user-level Mars config —
  change `model`, `effort`, `sandbox`, `approval`, or `tools`, or set
  `append_instructions` (Mars 0.52+) to add a rule to that agent while keeping
  upstream prompt updates.
- **Replace a skill or remove existing agent text in Mars:** copy the item into
  `.mars-src/skills/<name>/SKILL.md` or `.mars-src/agents/<name>.md`, edit it,
  and re-sync with Mars (`why` then reports `_self`). State the tradeoff: that
  one shadowed item stops receiving upstream updates until the local copy is
  removed. (To test a local checkout of a whole package, use Mars's `override
  <package> --path <dir>` command and re-sync.)
- **Customize inside a non-Mars plugin install:** do not assume a project-local
  file shadows a plugin skill — harnesses often namespace plugin skills so both
  copies load. Prefer an `AGENTS.md` override first; if replacing or disabling
  one plugin item directly, verify the running harness's current docs or config
  precedence before recommending a local copy.

## 3. Draft the Upstream Issue

Target the true source repository found in step 1. When `gh` is available,
search open issues there first so you add evidence to an existing issue instead
of opening a duplicate.

Include:
- **Source & version:** package name, version and commit from the time of the
  failure (plus wrapper plugin if bundled), and the item path
  (`skills/<name>/SKILL.md` or `agents/<name>.md`).
- **Observed failure:** generalized from the session — what the user asked,
  what the agent did wrong, and which model and harness ran it.
- **Suspected prompt text:** quote the exact line(s) that steered wrong, or
  name the gap at the decision point.
- **Proposed change:** the smallest edit that fixes the cause without slowing
  or narrowing ordinary runs.

Strip private project details, secrets, local filesystem paths, and internal
spawn or chat IDs. Show the draft to the human and file it with `gh` only once
they approve.
