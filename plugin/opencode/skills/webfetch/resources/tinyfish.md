# TinyFish: a hosted backup search and fetch

`tinyfish` is a hosted search and page-fetch service with its own CLI. Use it as a backup when
SearXNG is down. `wfetch` already tries it last wherever a key is set (`tinyfish auth status`), so
don't repeat a fetch by hand after `wfetch` fails.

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
`tinyfish auth set`. Don't run `tinyfish connect` or `config-claude`: they register an MCP server
and rewrite agent settings.
