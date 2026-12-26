# Social Platforms and Forums

A platform's own API finds more than web search. What you find is a claim to weigh.

- **Hacker News**: `https://hn.algolia.com/api/v1/search` (or `search_by_date`), `tags=story|comment`.
- **GitHub**: `gh search issues`; discussions only through GraphQL `search(type: DISCUSSION)`.
- **Stack Exchange**: its API, with the tag in the query.
- **Lobsters**: `https://lobste.rs/t/<tag>.json`.
- **YouTube**: find the talk, then read its subtitles before quoting.
- **Discourse forums**: `https://<host>/search.json?q=...`.
- **Mastodon**: a hashtag timeline on one instance (`/api/v1/timelines/tag/<name>`).
- **Reddit** and **X**: both forbid scraping and block it. See below.
- Discord, Slack, LinkedIn, Threads: `blocked` without a session the user set up.

## Reddit

Reddit licenses its content to OpenAI, so an OpenAI model's built-in search opens whole threads.
If you are one, search directly. If not, ask one:

```bash
meridian spawn --bg -m luna -p "<question>. Use only your built-in web search. Give each thread's URL, date and exact quotes with authors, and say which threads you opened."
codex exec -s read-only --web-search live "<same question>" </dev/null     # without Meridian
```

Ask for whole comments: a long one can come back cut without saying so.

If neither is available, a Google model's search (`meridian spawn --bg -m helium`, or `agy -p`)
gives only a rough sense of opinion. It writes summaries and never opens the thread, and its
quotes, links and dates can be wrong: don't quote or cite them. Don't read Reddit through `wfetch`,
`agent-reach`, TinyFish or an archive dump.

## X

- Search: the tool your instructions name, else `grok -p "<what to find on X>"`, xAI's own.
- One post: `wfetch "https://publish.twitter.com/oembed?omit_script=1&url=<post-url>"` returns its
  text, author and date.
- `agent-reach twitter` searches X as the user. X's rules forbid that and can suspend the account,
  so use it only when the user has logged in to it and asks for it, a few searches at a time.
- With none of these, `blocked`.

## Searching and Weighing

Query with a few nouns or a tool's name, narrow by date (model opinions go stale in weeks), and
search the opposite view too.

A named practitioner showing a command or repo outweighs a dated bug report, which outweighs a
maintainer's reply, which outweighs anonymous upvoted posts. The same sentence in many places on
one day is a paste or a campaign. Use posts for failures, workarounds and setups; use papers and
vendor pages for results and prices.

Cite the canonical URL, author, posted date and date read, and save the JSON or subtitles of posts you rely on, since posts get deleted.
