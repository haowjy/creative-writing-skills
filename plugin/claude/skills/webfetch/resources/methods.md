# Running a method by hand

Use these when `wfetch` is missing and can't be installed, or to shape one request yourself. Each
needs the setup in `setup.md`.

## `http`: Chrome's TLS fingerprint, then text extraction

```bash
uv run --with curl_cffi --with trafilatura --with certifi python - "$URL" <<'PY'
import sys, certifi, trafilatura
from curl_cffi import requests
r = requests.get(sys.argv[1], impersonate="chrome", timeout=30, verify=certifi.where())
print(trafilatura.extract(r.text, output_format="markdown", include_links=True) or "")
PY
```

HTTP 200 with almost no text means the page needs JavaScript, not that it is blocked: use a
renderer.

## `browser`: headless Chromium

```bash
playwright-cli open https://example.com
playwright-cli eval "document.body.innerText" > page.txt
playwright-cli close
```

`npm install -g @playwright/cli` provides `playwright-cli`; `playwright-cli --help` names its skill
for clicking, typing and scripted flows.

## `stealth`: FlareSolverr

Solves Cloudflare's "Just a moment…" check and DDoS-Guard. Turnstile and interactive CAPTCHAs
usually aren't solvable: report the page as blocked. `wfetch` never uses stealth on arXiv,
PubMed Central or Europe PMC; their terms forbid automated website downloads and each has an API.

```bash
curl -s "${FLARESOLVERR_URL:-http://localhost:8191}/v1" -H 'Content-Type: application/json' \
  -d '{"cmd":"request.get","url":"https://protected.example.com","maxTimeout":60000}' \
  | jq -r '.solution.response'
```

It returns HTML; extract text as the `http` method does. Its cookies are bound to the IP and
User-Agent that solved the check.

## `jina`: Jina Reader, from a different IP

```bash
curl -sS -H 'x-respond-with: markdown' ${JINA_API_KEY:+-H "Authorization: Bearer $JINA_API_KEY"} \
  "https://r.jina.ai/$URL"
```

`x-target-selector: <css>` returns one part of the page. `{"name":"AbuseAlleviationError"}` means
Jina refuses that domain; a very short result is a stub, not the page. The URL goes to a third
party, so don't send private ones.
