# Querying SearXNG directly (no helper)

`wsearch` is a thin wrapper over SearXNG's JSON API. Use this path when the helper is missing and
you cannot install it, or when you want to shape the request yourself.

## Query

```bash
curl -sS -G "${SEARXNG_URL:-http://localhost:8080}/search" \
  --data-urlencode "q=QUERY" \
  --data-urlencode "format=json" \
  --data-urlencode "categories=general" \
  --data-urlencode "time_range=month" \
  | jq -r '.results[] | "\(.title)\n\(.url)\n\(.content // "" | .[0:200])\n"'
```

Params: `categories`, `engines`, `language`, `time_range` (`day|week|month|year`), `safesearch`
(`0|1|2`), `pageno`. There is no `limit` — page with `pageno`.

Useful response fields: `results[]` (`title`, `url`, `content`, `engine`, `score`,
`publishedDate`), plus `answers`, `infoboxes`, `suggestions`, `unresponsive_engines`.

A 403 means the server has JSON output off (`setup.md`).
