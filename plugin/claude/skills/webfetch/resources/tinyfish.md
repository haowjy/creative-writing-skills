# TinyFish: a hosted backup search and fetch

`tinyfish` is a hosted search and page-fetch service with its own CLI. Use it as a backup when
SearXNG is down or `wfetch` has run out of methods on a public page, not as the default: every
call is billed to the user's TinyFish account. Use it only where `tinyfish auth status` shows a
key.

```bash
tinyfish search query "chip export rules 2026" --pretty          # 10 results: title, URL, snippet
tinyfish search query "..." --include-domains arxiv.org --page 1  # restrict domains, next page
tinyfish fetch content get <url> --format markdown               # a page as markdown (JSON envelope)
tinyfish fetch content get <url> --highlights "question"         # only the snippets that answer it
tinyfish wallet status --pretty                                   # balance and the price of each call
```

Without `--pretty` the output is JSON (`.results[]` with `title`, `url`, and `snippet` or `text`).

Search and fetch cost fractions of a cent per call (`tinyfish wallet status` lists current
prices); check the balance before a large batch. `agent`, `research`, `dataset` and `monitor` cost
cents to dollars per run: use them only when the user asks.

## Setup

`npm i -g @tiny-fish/cli`, then the user creates a key at <https://tinyfish.ai> and pipes it to
`tinyfish auth set`. Don't run `tinyfish connect` or `config-claude`: they register an MCP server
and rewrite agent settings.
