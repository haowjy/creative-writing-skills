# TinyFish: a hosted backup search and fetch

`tinyfish` is a hosted search and page-fetch service with its own CLI. Wherever a key is set
(`tinyfish auth status`), `wsearch` falls back to it when SearXNG is down or finds nothing, and
`wfetch` tries it last, so don't repeat either by hand. Use the CLI for what they don't offer, such
as `--include-domains` and `--highlights`.

```bash
tinyfish search query "your query" --pretty                     # 10 results: title, URL, snippet
tinyfish search query "..." --include-domains arxiv.org --page 1  # restrict domains, next page
tinyfish fetch content get <url> --format markdown               # a page as markdown (JSON envelope)
tinyfish fetch content get <url> --highlights "question"         # only the snippets that answer it
tinyfish wallet status --pretty                                   # balance and the price of each call
```

Without `--pretty` the output is JSON (`.results[]` with `title`, `url`, and `snippet` or `text`).

On the free Hobby plan, search and fetch cost nothing up to an allowance the whole account
shares; past it, or past the per-minute limit, calls return `429`. On the Builder plan every call
is billed (`tinyfish wallet status` lists prices). Space out a large batch. `agent`, `research`, `dataset` and `monitor` cost
cents to dollars per run: use them only when the user asks.

## Setup

`npm i -g @tiny-fish/cli`, then the user creates a key at <https://tinyfish.ai> and pipes it to
`tinyfish auth set`. `wsearch` and `wfetch` need only the key, not the CLI: they read
`TINYFISH_API_KEY`, else the key `auth set` saved in `~/.tinyfish/config.json`. Don't run `tinyfish connect` or `config-claude`: they register an MCP server
and rewrite agent settings.
