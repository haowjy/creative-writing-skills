← [Creative Writing Skills](../README.md)

# Installing Creative Writing Skills

Creative Writing Skills ships writing skills and specialist agents for long-form fiction and nonfiction, led by three primary agents: [**`muse`**](muse.md) (multi-agent fiction studio), [**`spark`**](spark.md) (single-chat fiction), and [**`press`**](press.md) (nonfiction).

- **Pick Mars CLI (zero-install)** if you want skills and native agents straight inside your existing coding tools (Claude Code, Codex, Grok Build, OpenCode, Antigravity, Pi) with no global install.
- **Pick a native plugin** if you only use one app (e.g., Claude Code or Claude.ai).
- **Pick Meridian CLI** if you want the coding system prompt replaced for writing sessions and multi-model passes across tools.

## Compatibility

*(Here **Meridian CLI** is the open-source terminal wrapper that runs your existing AI coding tools with writing-specific prompts, and **Meridian Flow** is the hosted web workspace built on this package. **Harness** means the app running the agent — Claude Code, Codex, Grok Build, OpenCode, Antigravity, or Pi.)*

| Feature | Meridian CLI | Meridian Flow *(waitlist)* | Claude Code | Grok Build / OpenCode / Antigravity | Codex *(native plugin)* | Claude.ai *(web / unified Desktop)* |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Skills | Yes | Yes | Yes | Yes | Yes | Marketplace or upload |
| Specialist agents | Yes | Yes | Yes | Yes | No *(use Mars CLI or Meridian CLI)* | Unified Desktop only *(ignored in web chat)* |
| Replaces coding system prompt for the session | Yes | Yes | No | No | No | N/A |
| Mix agentic coding tools & models across passes | Yes | Yes | No | No | No | No |
| Strip inline notes on blind reads | Automatic via [`clean_read.py`](../skills/iceberg-method/resources/clean_read.py) | Built-in | Automatic via [`clean_read.py`](../skills/iceberg-method/resources/clean_read.py) | Automatic via [`clean_read.py`](../skills/iceberg-method/resources/clean_read.py) | Manual | Manual |

*Pi isn't in the table: through Mars CLI it gets the skills but runs no specialist agents, and through Meridian CLI it gets everything in the Meridian CLI column. See [Pi](#pi).*

After installing in any non-Meridian app, **run `/project-setup` once before writing** (see each app below). On Claude.ai web chat it returns `AGENTS.md`, a `kb/` layout, and style guidance as text to save in your Claude Project; on apps that write files in your project folder (including unified Claude Desktop with a granted folder) it creates those files directly. On Claude Code, Codex, and Grok Build, agents never start `/project-setup` on their own.

On apps that write files in your project folder and support agents, `muse` runs the bundled [`clean_read.py`](../skills/iceberg-method/resources/clean_read.py) script automatically to produce a clean copy before a blind `reader-sim` or `character-sim` pass. On Claude.ai web chat and Codex's native plugin, delete inline comments and internal links from a copy before a blind read.

**Shared limitation on native plugins (Claude Code, Grok Build, OpenCode, Antigravity):** agents can bypass your app's blocks on risky shell commands such as `git reset --hard`.

**Shared limitation on OpenCode and Antigravity:** OpenCode and Antigravity can start `/project-setup`, `/writing-loop`, or `/arc-loop` without you asking.

---

## Mars CLI (zero-install)

[Mars](https://github.com/haowjy/mars-agents) installs the full skill set and native agents into your project's harness directories (`.claude`, `.codex`, `.grok`, `.opencode`, `.agy`, `.pi`) without requiring Meridian CLI or a global install. Plain Pi runs the skills only (see [Pi](#pi)). This is also the fastest way to get native `.codex/agents/` in Codex.

Run from your project folder (replace `claude` with `claude,codex`, `grok`, `opencode`, `agy`, or `pi`):

```bash
# Node (npx)
npx -y @meridian-flow/mars-agents@latest add haowjy/creative-writing-skills --link claude

# Python (uv)
uvx --from mars-agents@latest mars add haowjy/creative-writing-skills --link claude
```

To use another tool in the same project later, run the command again with its name, such as `--link codex`. The tools you already linked stay, and the package updates to its newest version.

**Other Agent Skills-compatible tools (skills only):** if your tool isn't listed above, install the compiled skills (no specialist agents; best paired with `/spark` or `/press`) via the [Skills CLI](https://skills.sh):

```bash
npx skills add https://github.com/haowjy/creative-writing-skills/tree/main/plugin/claude
```

**First run:** open your linked tool in that folder, run `/project-setup` once (unprefixed), then launch [`muse`](muse.md), [`spark`](spark.md), or [`press`](press.md) directly — in Claude Code via Mars use `claude --agent muse` (no `creative-writing-skills:` prefix), in Codex select the agent from the `codex` agent picker (`.codex/agents/`), or invoke `/muse`, `/spark`, `/press` inside an existing chat. Pi uses `/skill:` commands instead; see [Pi](#pi).

---

## Meridian CLI

[Meridian CLI](https://github.com/haowjy/meridian-cli) wraps the agentic coding tools you already have installed (Claude Code, Codex, OpenCode, Antigravity, and Pi), replaces their coding system prompt for the writing session without changing your normal coding setup, and lets specialist passes run across different tools and models.

Install [Meridian CLI](https://github.com/haowjy/meridian-cli) (0.45 or later; requires at least one coding tool installed — Claude Code, Codex, OpenCode, Antigravity, or Pi), then initialize your project folder, link your tool (`claude`, `codex`, `opencode`, `agy`, or `pi`), and launch:

```bash
uv tool install meridian-cli   # or: pipx install meridian-cli / pip install meridian-cli

# Link whichever tools you have installed (claude, codex, agy, opencode, pi):
meridian init --add haowjy/creative-writing-skills --link claude,codex,agy,opencode,pi
meridian
```

*(Or use `meridian bootstrap --add haowjy/creative-writing-skills --link claude,codex,agy,opencode,pi` to initialize, install, and start guided project setup in one command.)*

`meridian` starts `muse`, this package's default agent. Run `meridian -a spark` or `meridian -a press` to start those, or set a default with `meridian config set primary.agent muse`.

### Lower-cost and free models (`mars.toml`)

Any project installed with Mars CLI or Meridian CLI can override agent models in its root `mars.toml`, then run `mars sync` (or `meridian mars sync`). To override one agent:

```toml
[agents.writer]
model = "sonnet"
```

To shift the whole `muse` studio to lower-cost tiers (`sonnet`, `helium`, `sol`, plus `hy4-flash` and `deepseek` when OpenCode or Pi is linked), splice your picks ahead of `"..."` so the package's remaining backups stay intact and unavailable harnesses are skipped automatically:

```toml
[agents.muse]
models = ["sonnet", "helium", "sol", "hy4-flash", "..."]

[agents.writer]
models = ["helium", "sonnet", "hy4-flash", "sol", "..."]

[agents.critic]
models = ["sol", "sonnet", "helium", "deepseek", "..."]

[agents.reader-sim]
models = ["sol", "sonnet", "helium", "hy4-flash", "..."]

[agents.character-sim]
models = ["sonnet", "helium", "deepseek", "terra", "..."]
```

To run on free-tier models (for example through OpenCode or Pi), run `mars models list --all` (or `meridian mars models list --all`) to check the current `-free` model IDs your harness offers — free lineups rotate — and put those IDs first:

```toml
[agents.muse]
models = ["opencode/hy4-flash-free", "opencode/deepseek-v4.1-flash-free", "..."]

[agents.writer]
models = ["opencode/hy4-flash-free", "opencode/deepseek-v4.1-flash-free", "..."]

[agents.critic]
models = ["opencode/deepseek-v4.1-flash-free", "opencode/hy4-flash-free", "..."]

[agents.reader-sim]
models = ["opencode/hy4-flash-free", "opencode/deepseek-v4.1-flash-free", "..."]

[agents.character-sim]
models = ["opencode/deepseek-v4.1-flash-free", "opencode/hy4-flash-free", "..."]
```

For the lowest single-chat token use on any host, run **`spark`** (defaults to `sonnet`, no subagent spawns). See `mars models aliases` (or `meridian mars models aliases`) for every built-in alias.

---

## Claude.ai

Add the skills to Claude.ai using one of these methods:

- **Add the marketplace:** in the sidebar, **Customize** → **Plugins** (or **Plugins**) → **Add** → **Add marketplace** → **Add from a repository**, enter `haowjy/creative-writing-skills`, click **Sync**, then install the **creative-writing-skills** plugin. It needs no folder path, and you get the full plugin.
- **Upload one plugin zip:** from the [latest release](https://github.com/haowjy/creative-writing-skills/releases/latest), pick `creative-writing-skills-plugin.zip`, not GitHub's "Source code" zip or **Download ZIP**, which hold the whole repository and aren't packaged as a plugin to upload. Then **Customize** → **Plugins** → **Add** → **Upload plugin**.
- **Upload individual skills:** download the `.skill` files from the same release (see the recommended starter list under **Start writing** below; note that `writing-loop`, `arc-loop`, and `swarm` ship only in the full plugin zip, not as standalone `.skill` files), then **Customize** → **Skills** → **Add** → **Upload skill** for each one.

**First run:** enable **`project-setup`** in **Customize** → **Skills**, type `/project-setup`, and describe your project. In web chat it gives you `AGENTS.md`, a `kb/` layout, and style guidance as text to save in your Claude Project (in unified Claude Desktop with a granted local folder, it can write files directly).

**Start writing:** enable **`spark`** (lightweight single-chat fiction — best fit on web chat), **`muse`** (runs without isolated subagents on web chat), or **`press`** (nonfiction) and describe what you want to write. If you're uploading skills one at a time, start with `project-setup`, `spark` (or `muse`), and `story-workflow`, then add `writing-principles`, `llm-writing-habits`, `draft-separately`, `iceberg-method`, `creative-writing-craft`, `nonfiction-craft`, `writer-skill`, `story-planning`, `worldbuilding`, `story-review`, `style-creator`, and `story-memory`; for blind or POV-isolated passes, also upload `reader-sim` with `reader-sim-skill`, and `character-sim` with `character-sim-skill`.

**Note:** In standard Claude.ai web chat (or on the separate Chat tab), plugin agents are ignored and chat runs skills only — open a fresh chat with `/reader-sim` or `/character-sim` and paste only the clean chapter or POV notes for isolated passes. In the unified Claude Desktop experience, plugin agents and granted local folders are supported.

---

## Claude Code

Claude Code loads both the skills and the specialist agents, and writes project files directly.

Add the marketplace and install (run these slash commands inside Claude Code, not your shell):

```bash
/plugin marketplace add haowjy/creative-writing-skills
/plugin install creative-writing-skills@creative-writing-skills
```

**First run:** in your project folder, run project setup once:

```
/creative-writing-skills:project-setup
```

**Start writing:**

```bash
# Native plugin
claude --agent creative-writing-skills:muse    # delegating fiction lead
claude --agent creative-writing-skills:spark   # solo-drafting fiction
claude --agent creative-writing-skills:press   # nonfiction

# Installed via Mars CLI
claude --agent muse
claude --agent spark
claude --agent press
```

---

## Codex, Grok Build (formerly Cursor), and OpenCode

Grok Build and OpenCode load both skills and agents. Codex's native plugin loads skills only: enable `/spark`, `/muse`, or `/press`, or install via Mars CLI or Meridian CLI above to get `.codex/agents/`:

```bash
# Codex
codex plugin marketplace add haowjy/creative-writing-skills
codex plugin add creative-writing-skills@creative-writing-skills

# Grok Build (formerly Cursor; `agent` is an alias for `grok`)
grok plugin marketplace add haowjy/creative-writing-skills
grok plugin install creative-writing-skills --trust

# OpenCode (append #main to track updates instead of pinning)
opencode plugin add git+https://github.com/haowjy/creative-writing-skills.git
```

**First run:** run `/project-setup` once before writing.

**Start writing:**
- **Grok Build, OpenCode:** select the `muse` (or `spark` / `press`) agent in your project folder.
- **Codex (native plugin):** enable `/spark` or `/press` (`/muse` runs without isolated subagents), or install via Mars CLI or Meridian CLI above to get `.codex/agents/`.

---

## Antigravity

Antigravity loads both the skills and the agents:

```bash
agy plugin install https://github.com/haowjy/creative-writing-skills/tree/main/plugin/agy
```

**First run:** run `/project-setup` once, then start a session with `agy --agent muse`, `agy --agent spark`, or `agy --agent press`.

**Model limitation:** Antigravity agent files do not support arbitrary cross-provider models or a separate reasoning `effort` field ([google-antigravity/antigravity-cli#1496](https://github.com/google-antigravity/antigravity-cli/issues/1496)).

---

## Pi

Install through Mars CLI or Meridian CLI above with `pi` among the linked tools:

```bash
# Mars CLI (npx shown; uvx works as in the Mars CLI section)
npx -y @meridian-flow/mars-agents@latest add haowjy/creative-writing-skills --link pi

# Meridian CLI
meridian init --add haowjy/creative-writing-skills --link pi
```

Don't install this repository with Pi's own `pi install git:...`: Pi would load only the source skills instead of the full built plugin (including bundled dependencies).

**Plain Pi runs the skills only.** Pi has no specialist agents of its own, so `muse` runs without isolated subagents there: `/skill:spark` (single-chat fiction) or `/skill:press` fits best. Use Meridian CLI to run `muse` with its specialist agents on Pi.

**First run:** run `pi` in the project folder and trust it when asked (Pi reads a project's files only in trusted folders), then run `/skill:project-setup` once and start with `/skill:spark`, `/skill:press`, or `/skill:muse` (Pi's skill commands carry the `skill:` prefix). With Meridian CLI, `meridian` starts `muse` as usual.

---

## Meridian Flow

To write in your [Meridian Flow](https://www.meridian-flow.com/) Spaces from Claude Code, Codex, OpenCode, Antigravity, or Pi, add the [Meridian Flow plugin](https://github.com/haowjy/meridian-flow-plugin) beside these skills. You need a Meridian Flow account (currently by waitlist). With Mars CLI or Meridian CLI, install both packages together (link only the tools you have installed):

```bash
# Mars CLI (npx shown; uvx works as in the Mars CLI section)
npx -y @meridian-flow/mars-agents@latest add haowjy/creative-writing-skills haowjy/meridian-flow-plugin --link claude,codex

# Meridian CLI
meridian init --add haowjy/creative-writing-skills --add haowjy/meridian-flow-plugin --link claude,codex
```

Then sign in to Meridian Flow once in each tool, as the plugin's [Meridian or Mars](https://github.com/haowjy/meridian-flow-plugin/blob/main/INSTALL.md#meridian-or-mars) steps show. If you installed these skills with a tool's own plugin instead, install the Flow plugin the same way: see the plugin's [install guide](https://github.com/haowjy/meridian-flow-plugin/blob/main/INSTALL.md) for each tool. Grok Build isn't covered yet.
