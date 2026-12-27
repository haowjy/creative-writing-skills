# Search setup

`wsearch` needs a SearXNG server with JSON output on, or a TinyFish key; everything else is optional.
`scripts/install` with no flags reports what answers and prints the command for each missing piece.

| You have | Run |
|---|---|
| A SearXNG server | `scripts/install --searxng-url http://host:port` |
| Docker, no server | `scripts/install --start-searxng` |
| Neither, or too little memory for Docker | a TinyFish key (the `webfetch` skill's `resources/tinyfish.md`) |

A server you run yourself needs `search.formats: [html, json]` in `settings.yml`, or every query
returns 403.

## Which one answers

`wsearch` tries SearXNG, then TinyFish, and stops at the first with results. To change that, set
`WSEARCH_ORDER` in the environment or in `~/.config/websearch/env`; a name left out is off:

```bash
WSEARCH_ORDER=tinyfish            # a laptop with no SearXNG
WSEARCH_ORDER=tinyfish,searxng    # TinyFish first
```

TinyFish covers general and news searches (`-c news`), `-t` and `-l`; other categories and `-e`
engines need SearXNG. `-e tinyfish` asks TinyFish alone.

## Keyed engines inside SearXNG

SearXNG's default engines scrape other search pages and get rate-limited or served CAPTCHAs; one
keyed engine answers from its own index and keeps results useful.

| Engine | Free allowance | Setup |
|---|---|---|
| Exa (recommended) | $10 a month, no card: about 2,500 searches | key from <https://dashboard.exa.ai/api-keys>, then `scripts/install --exa-key KEY` |
| Brave | $5 a month, card required: about 1,000 searches; terms forbid storing results | key from <https://api-dashboard.search.brave.com/register>, then `scripts/install --brave-key KEY` |

Keep Exa at `search_type: instant` ($4 per 1,000, against `auto`'s $7); a value the module
doesn't accept drops the engine silently.

## Outside SearXNG

Hosted search APIs (`providers.md`); `agent-reach` (the `webfetch` skill's
`resources/agent-reach.md`).
