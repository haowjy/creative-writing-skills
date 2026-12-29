# claude.ai, Claude Desktop, and Cowork

These all install skills from the plugin marketplace. Cowork runs both agents
and skills against a local project folder; claude.ai and Claude Desktop chat
run skills only.

## Setup

Add the marketplace from the repository: **Customize** → **Personal plugins**
→ **+** → **Create plugins** → **Add marketplace** → **Add from repository**,
enter `haowjy/creative-writing-skills`, then sync and install the
**creative-writing-skills** plugin.

To install from a single download instead of connecting GitHub, download
`creative-writing-skills-plugin.zip` from the
[latest release](https://github.com/haowjy/creative-writing-skills/releases/latest)
and use **Customize** → **Personal plugins** → **+** → **Upload plugin**. To
load individual skills one at a time, download the `.skill` files from the same
release and use **Customize** → **Skills** → **+** → **Upload skill**.

## First Session

1. Run the `project-setup` skill from the plugin (on claude.ai and Claude
   Desktop chat, toggle **project-setup** on; in Cowork, invoke
   `project-setup` in the project folder).
2. On claude.ai and Claude Desktop chat without local file access, return
   `AGENTS.md`, KB notes, and style files as text for the author to save and
   paste into later sessions. In Cowork (or Desktop with folder access), write
   the files directly to the project.
3. Hand off into the first writing step:
   - **claude.ai / Claude Desktop chat (skills only):** turn on
     **spark** (or **muse**) for fiction, or **press** for non-fiction.
   - **Cowork (agents + skills):** start with `/creative-writing-skills:muse` (full multi-agent fiction
     studio), `/creative-writing-skills:spark` (lightweight single-chat fiction), or `/creative-writing-skills:press`
     (non-fiction) — or launch the matching agent.
