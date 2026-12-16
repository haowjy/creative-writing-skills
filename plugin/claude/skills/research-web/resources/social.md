# Social Platforms and Forums

Advice for finding what practitioners say on forums and social sites, which general
web search covers badly. A platform's own API usually finds more than a web search,
and what you find is a claim to weigh, not a finding.

## Where to Search

These official APIs answer without a key:

- **Hacker News**: Algolia, `https://hn.algolia.com/api/v1/search` (or
  `search_by_date`), with `tags=story` or `tags=comment`.
- **GitHub issues and discussions**: `gh search issues`; discussions are reachable only
  through GraphQL `search(type: DISCUSSION)`.
- **Stack Exchange**: its API, with the tag (`[langchain]`) in the query.
- **Lobsters**: `https://lobste.rs/t/<tag>.json`.
- **YouTube**: search by talk title or speaker, then read the subtitles of what you
  will quote.
- **A project's Discourse forum**: `https://<host>/search.json?q=...`.
- **Mastodon**: a hashtag timeline on one instance (`/api/v1/timelines/tag/<name>`);
  full-text search needs an account.

X has no free search API, so it takes an X-capable search tool from the environment or
instructions; without one, X is `blocked` (login). Reddit's own site and API refuse
unauthenticated agents; the Arctic Shift and PullPush archives answer "what did r/<name>
say" when you name the subreddit, and a hit from them is worth labelling as an
unofficial archive. Discord, Slack, LinkedIn, Threads, and XiaoHongShu need the human's
account; without a session they have set up, they are `blocked` (login).

## Querying

Two or three nouns, the library or tool name, or a known title work better than a
natural-language question. Narrowing by date helps: a thread about which model is best
goes stale in weeks. An LLM-backed search tool gives more checkable results when asked
for URLs, handles, and dates, and a second query for the opposite view finds what the
first one missed.

## Weighing a Post

Roughly in order of weight: a named practitioner showing a command, gist, or repo; a bug
report with a date and a version; a maintainer's reply; then anonymous high-score posts.
Upvotes are not truth. The same sentence in several places on the same day is usually a
paste or a campaign.

Social evidence is good for a failure someone hit, a workaround, a practitioner's setup,
or the fact that people disagree. For which model is better, a paper's result, or a
current price, the paper or the vendor page is the better source.

## Citing

A reader can find a post again from its canonical URL (the `reddit.com` thread URL even
when an archive found it), the author, the posted date, and the date you read it. Quote
a short span. Posts get deleted, so the JSON or subtitle file of one you rely on is worth
saving.
