---
name: creative-researcher
description: "Deprecated: use `web-researcher` loading `/creative-research` for fiction web research. Kept for backward compatibility."
model-invocable: false
mode: subagent
models:
  - helium
  - {model: terra, effort: medium}
  - grok
  - sonnet
  - kimi
effort: medium
skills:
  load: [research-web, creative-research]
  available: [webfetch, websearch]
tools:
  bash: allow
  write: allow
  edit: allow
  web: allow
  notebook: deny
  ask_user: deny
sandbox: danger-full-access
approval: never
---

# Creative Researcher (Deprecated)

Prefer `web-researcher` loading `/creative-research` for new runs. When invoked
directly, research the question you are given with `/creative-research`.
