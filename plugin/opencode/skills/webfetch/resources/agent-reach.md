# Agent Reach

Fallback for pages and searches `wfetch` and `wsearch` cannot reach: login walls, bot challenges, and empty results. Covers X, Reddit, Bilibili, XiaoHongShu, YouTube subtitles, and general pages through its `web` channel.

## Install and update

```bash
uv tool install https://github.com/Panniantong/Agent-Reach/releases/latest/download/agent-reach.zip
agent-reach setup
agent-reach update
```

`setup` enables the default channels and installs its own skill. The PyPI package named `agent-reach` is a different project. `uv` is required; install it with `curl -LsSf https://astral.sh/uv/install.sh | sh`.

## Use

```bash
agent-reach channels                    # channels, actions, params — live source of truth
agent-reach read <url>                  # picks the channel from the URL
agent-reach twitter search "query"      # X / Twitter
agent-reach reddit search "query"       # Reddit
agent-reach bilibili search "python"    # Bilibili
```

Each command prints one JSON object: `{ok, channel, action, items, meta, error}`. `error.hint` gives the fix. Common error codes: `NEED_LOGIN`, `UPSTREAM_BROKEN`, `RATE_LIMITED`.

Default channels: `web`, `youtube`, `github`, `v2ex`, `bilibili`. Optional: `xiaohongshu`, `reddit`, `linkedin`, `boss`, `xueqiu`, `xiaoyuzhou`. Experimental: `twitter`, `facebook`, `instagram`. Run `agent-reach channels` for the current list.

## Login and keys

`agent-reach login <channel>` opens a browser window for the user, so only the user runs it, never an agent. First use can copy that site's login from the user's Chrome. Keys go in `agent-reach configure <key>` in the user's terminal.

Reddit and X forbid automated access and can suspend the signed-in account: `/creative-writing-skills:research-web` `resources/social.md` says what to use first.

Social channels break when platforms change their anti-bot rules. Report that as a named blocker.
