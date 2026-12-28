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

Reddit forbids scraping and blocks direct page fetches. Don't read Reddit by fetching its pages or
through an archive dump. If your built-in web search can't open the threads you need, mark Reddit
`blocked` and ask the writer to paste the thread or comments they care about.

## X

- One post: fetching `https://publish.twitter.com/oembed?omit_script=1&url=<post-url>` returns its
  text, author and date.
- Broad search isn't available without a connected X search tool: mark it `blocked` or ask the
  writer to paste the posts.

## Searching and Weighing

Query with a few nouns or a tool's name, narrow by date (model opinions go stale in weeks), and
search the opposite view too.

A named practitioner showing a command or repo outweighs a dated bug report, which outweighs a
maintainer's reply, which outweighs anonymous upvoted posts. The same sentence in many places on
one day is a paste or a campaign. Use posts for failures, workarounds and setups; use papers and
vendor pages for results and prices.

Cite the canonical URL, author, posted date and date read, and save the JSON or subtitles of posts you rely on, since posts get deleted.
