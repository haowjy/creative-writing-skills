# Local Projects: Git and Source Tags

For projects on the author's own machine (Claude Code, meridian-cli, and other
local harnesses). Meridian Flow keeps its own history and records who wrote
what, and claude.ai has no project files, so neither needs this.

## Git

If `git` isn't installed, offer to install it and run the install only
with the author's OK (macOS: `xcode-select --install`; Windows:
`winget install Git.Git`; Linux: the system package manager). If the folder
isn't a repository, offer `git init` and a `.gitignore` covering the scratch
and work folders. When the project uses git, offer this block for its
`AGENTS.md`, merged with any git conventions it already has:

```markdown
## Versions and Git

- Drafts and takes are files in the work directory (`ch03-v2.md`,
  `ch03-take-b.md`), so two versions can be read side by side.
- Git records what the author accepted: accepted chapters and rulings. Agents
  commit only when the author asks, with a message that names what was
  accepted.
- Compare prose with `git diff --word-diff` (or `--color-words`). A paragraph
  is one line, so a plain diff marks the whole paragraph as changed.
- Branch only for a direction experiment across many files (an alternate
  spine, a renamed cast), not for a one-scene take.
```

Leave staging and worktrees out of this block: staging used as "edits awaiting
approval" breaks when several agents edit at once.

## Source Tags

Ask once whether the author wants planning and brainstorm notes
to mark who proposed what. If yes, add this to the project's `AGENTS.md`:

```markdown
## Source Tags

In planning, brainstorm, and state notes (lore, architecture, and work-directory
brainstorms; not kb pages, which hold only accepted prose and rulings):

- Untagged text: the author said it.
- `<AI>...</AI>`: an AI suggestion the author hasn't adopted.
- `<hidden>...</hidden>`: author-only spoilers and planned reveals. Strip these
  before briefing a writer or `reader-sim`.
- `<rejected>...</rejected>`: ruled out, with the reason.

Tags record who proposed something, not that it's settled: an untagged author
decision can still be revisited.
```
