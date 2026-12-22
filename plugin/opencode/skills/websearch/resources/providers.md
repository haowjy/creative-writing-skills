# Hosted search APIs

Call one directly when SearXNG is down, or when you need something it can't proxy: a semantic
index, or search and page content in one call. Each needs its own key, is metered after a free
allowance, and costs the user money once that runs out; use one only where its key is already set.

| Need | Provider |
|---|---|
| Pages *like* this one (semantic) | Exa |
| Search and page content in one call | Exa, Firecrawl, Tavily |
| An independent index when SearXNG's engines are blocked | Brave, Exa |
| Google's ranking specifically | Serper |

```bash
# Exa: key EXA_API_KEY, https://dashboard.exa.ai/api-keys
curl -sS https://api.exa.ai/search -H "x-api-key: $EXA_API_KEY" -H 'Content-Type: application/json' \
  -d '{"query":"QUERY","numResults":5,"text":true}' | jq -r '.results[] | "\(.title)\n\(.url)\n"'

# Brave: key BRAVE_API_KEY, https://api-dashboard.search.brave.com/register
curl -sS -G https://api.search.brave.com/res/v1/web/search --data-urlencode "q=QUERY" \
  -H "X-Subscription-Token: $BRAVE_API_KEY" -H 'Accept: application/json' \
  | jq -r '.web.results[] | "\(.title)\n\(.url)\n"'

# Tavily: key TAVILY_API_KEY, https://app.tavily.com
curl -sS https://api.tavily.com/search -H "Authorization: Bearer $TAVILY_API_KEY" \
  -H 'Content-Type: application/json' -d '{"query":"QUERY","max_results":5}' \
  | jq -r '.results[] | "\(.title)\n\(.url)\n"'

# Firecrawl (results with page markdown): key FIRECRAWL_API_KEY, https://www.firecrawl.dev
curl -sS https://api.firecrawl.dev/v1/search -H "Authorization: Bearer $FIRECRAWL_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"query":"QUERY","limit":5,"scrapeOptions":{"formats":["markdown"]}}' \
  | jq -r '.data[] | "\(.title)\n\(.url)\n"'

# Serper (Google results): key SERPER_API_KEY, https://serper.dev
curl -sS https://google.serper.dev/search -H "X-API-KEY: $SERPER_API_KEY" \
  -H 'Content-Type: application/json' -d '{"q":"QUERY"}' | jq -r '.organic[] | "\(.title)\n\(.link)\n"'
```

Without a key, don't query a provider's website instead: that is the scraping the key replaces,
and it gets the IP blocked.
