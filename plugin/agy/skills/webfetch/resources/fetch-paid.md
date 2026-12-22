# Paid fetch APIs

For the hardest targets or batch crawls. Each costs money, so use one only where the user has set
its key; all of them render JavaScript and handle most bot protection server-side.

```bash
# Firecrawl (FIRECRAWL_API_KEY): scrape, crawl or search, as markdown
curl -sS https://api.firecrawl.dev/v1/scrape -H "Authorization: Bearer $FIRECRAWL_API_KEY" \
  -H 'Content-Type: application/json' -d '{"url":"URL","formats":["markdown"]}' | jq -r '.data.markdown'

# Exa (EXA_API_KEY): page contents, live-crawled if needed
curl -sS https://api.exa.ai/contents -H "x-api-key: $EXA_API_KEY" -H 'Content-Type: application/json' \
  -d '{"urls":["URL"],"text":true}' | jq -r '.results[0].text'

# ScrapingBee (SCRAPINGBEE_API_KEY): rendering and premium proxies on a plain GET
curl -sS "https://app.scrapingbee.com/api/v1/?api_key=$SCRAPINGBEE_API_KEY&url=URL&render_js=true"
```

Bright Data sells residential-proxy access for scale. Cache what you fetch: loops add up fast.
