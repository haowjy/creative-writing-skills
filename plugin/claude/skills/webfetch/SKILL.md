---
name: webfetch
description: 'Use your built-in page fetch first. Load when you have none, its result came back blocked or nearly empty, or you need the page''s exact text: `wfetch` renders JavaScript and escalates past blocks.'
metadata:
  type: reference
user-invocable: false
---

# Web Fetch

If you have a built-in page fetch, use it first. Use `wfetch` when it is missing, blocked or nearly empty, or when you need the page's exact text and it returns a summary.

```bash
wfetch <url>            # markdown; JavaScript rendered when the page needs it
wfetch --json <url>     # method, status, char count
wfetch --strategy browser <url>   # force rendering: the page came back missing content it loads later
```

`wfetch` escalates past blocks on its own (`resources/fetch-strategy.md`). When every method fails, try `agent-reach` for sites the user has signed in (`resources/agent-reach.md`) or an archived copy (`resources/fetch-archives.md`); otherwise report the blocker.

Reddit and X block `wfetch`, and their terms forbid working around that: use the routes in `/creative-writing-skills:research-web` `resources/social.md`. For TikTok, Instagram, YouTube, or Facebook posts, profiles, comments, or transcripts, use the `treg` CLI where installed (`treg catalog search "<platform> <job>"`; append `:free` to supported tool IDs for the daily free tier).

If `wfetch` is missing, run `scripts/install` and pass the commands it prints to the user; `resources/setup.md` lists every method and service, including TinyFish (`resources/tinyfish.md`) and paid APIs (`resources/fetch-paid.md`). Without it, run a method by hand (`resources/methods.md`).
