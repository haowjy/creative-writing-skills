---
name: websearch
description: 'Load when you need web search and the harness has none, or its results are blocked or thin: `wsearch` through SearXNG.'
metadata:
  type: reference
---

# Web Search

```bash
wsearch "rust async runtime comparison"
wsearch -n 5 -t month -c news "chip export rules"   # count, recency, category
```

`wsearch -h` lists the flags. Read pages with the `webfetch` skill. For X, use the tool your instructions name; for YouTube, GitHub or empty results, `agent-reach` where installed (see the `webfetch` skill).

When results are thin or `wsearch` notes unresponsive engines, try another backend (`resources/setup.md`, `resources/providers.md`) and name the failing engines. If `wsearch` is missing, run `scripts/install` and pass the commands it prints to the user. Without it, query SearXNG directly (`resources/direct-api.md`).
