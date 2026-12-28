# claude.ai edition sources

`claude-ai/` at the repo root is the text-only copy of the plugin that is submitted
to Claude's plugin directory for chat and Cowork users. `scripts/build_claude_ai.py`
builds it from `plugin/claude` and the sources here; never edit `claude-ai/` by hand.
The directory takes only text from an unverified publisher, so the copy ships no
programs and its text never tells Claude to run one, install one, or read a key from
the user's machine. The portal's rules are in `directory-rules.md`, copied from its
Validate report; Anthropic doesn't publish them.

- `README.md`: the listing's README, for a fiction writer with no terminal. Keep at
  least three example prompts (directory policy 3E) and the line sending Claude Code
  users to the full plugin.
- `text-only/<skill>/`: a hand-written skill that replaces the built one whole, for
  skills built around a program. Its description promises only what it does without
  the program, and it names the full plugin for the rest. A folder whose skill the
  plugin no longer ships fails the build.
- `edition.toml`: the skills the copy leaves out, and exact passages rewritten in
  otherwise text skills. When the build fails because an `old` no longer matches
  once, the passage changed upstream: rewrite the entry against the new text, so the
  copy never keeps a stale version. When it fails because text names a left-out
  skill, add a replacement that removes the mention; entries in the skill lists Mars
  writes into agents are dropped automatically.

## Decisions

- **`atlas` is a snapshot pinned to one runtime.** Its `SKILL.md` and resources are
  copied from meridian-base v0.35.19 and load that version's runtime from the CDN, so
  the directives it teaches always match the runtime a page loads. Refresh the
  snapshot, pin included, on purpose when a newer runtime is worth it; the upstream
  `atlas` changing doesn't break this copy.
- **`media-production` is patched, not hand-written:** its only program is an FFmpeg
  helper, and the rest is a production method worth keeping current.
- **Every skill and agent ships except three** (the owner's call): `webfetch` and
  `websearch`, because Claude's built-in web search and fetch do their job, and
  `ai-checker`, because its model is too large a download for a cloud session. The
  craft review by reading covers what `ai-checker` added. `media-production` and
  `session-miner` ship, though directory policy on AI media and chat history may
  refuse them; if the submission is refused for them, add them to `leave_out` and
  resubmit.
- **Frontmatter is flattened by the build:** descriptions on one line, lists as
  `[...]`, which Claude Code reads like `- item` lines (a subagent still preloads its
  `skills` and loses its `disallowedTools`). Mars writes the multi-line form
  (haowjy/mars-agents#692); keep the flattening until Mars writes the flat form.
- **No `.gitattributes` with `export-ignore`:** the portal refuses the repository.

## What the build can't check

The build fails on every rule a script can check (types, `#!`, refused file names,
package files, size with 10 KiB spare, frontmatter form, commands that run a file or
install, downloads in a shell, credentials read from the environment, `@` imports,
dangling skill references). It can't check:

- code outside a fenced block, which the portal refuses and no pattern tells apart
  from prose;
- whether a description matches what the skill does (policy 2B);
- the portal's safety scan and policy review;
- the icon: a square PNG of 512 to 2048 px saved as `icon.png` here, which the
  build copies to `claude-ai/.claude-plugin/icon.png`. The portal takes it only the
  first time the plugin is saved there.
