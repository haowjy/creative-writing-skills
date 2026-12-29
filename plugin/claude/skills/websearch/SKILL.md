---
name: websearch
description: 'Use your built-in web search first. Load when you have none, or its results came back blocked or thin: `wsearch` through SearXNG or TinyFish.'
metadata:
  type: reference
user-invocable: false
---

# Web Search

If you have a built-in web search, use it first. `wsearch` shares rate limits and monthly credits with every other agent on the machine, so keep it for when the built-in search is missing, blocked or thin.

```bash
wsearch "rust async runtime comparison"
wsearch -n 5 -t month -c news "chip export rules"   # count, recency, category
```

`wsearch -h` lists the flags. Read pages with the `webfetch` skill. For Reddit and X, see `/creative-writing-skills:research-web` `resources/social.md`; for YouTube, GitHub or empty results, `agent-reach` where installed (see the `webfetch` skill). For TikTok, Instagram, YouTube, or Facebook (search, profiles, comments, transcripts), try the `treg` CLI where installed (`treg catalog search "<platform> <job>"`; append `:free` to supported tool IDs for the daily free tier).

`wsearch` asks SearXNG first and falls back to TinyFish where a key is set; `WSEARCH_ORDER` changes that (`resources/setup.md`). When results are thin or `wsearch` notes unresponsive engines, try another backend (`resources/setup.md`, `resources/providers.md`) and name the failing engines. If `wsearch` is missing, run `scripts/install` and pass the commands it prints to the user. Without it, query SearXNG directly (`resources/direct-api.md`).
