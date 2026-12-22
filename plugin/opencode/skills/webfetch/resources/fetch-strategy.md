# How `wfetch` picks a method

It tries methods in order and stops at the first that returns the page; `--strategy` picks where
to start (default `auto` starts at `browser`; `fast` starts at `http`).

| Method | What it does |
|---|---|
| `http` | `curl_cffi` with Chrome's TLS fingerprint, then `trafilatura` extraction; no JavaScript |
| `browser` | Headless Chromium via Playwright; keeps a per-site profile so a solved Cloudflare check is reused |
| `stealth` | FlareSolverr; never used on arXiv, PubMed Central or Europe PMC |
| `jina` | Jina Reader, rendering from a different IP |

A block (401/403/429, Cloudflare) or empty text escalates to the next method. A 404/410 or a 5xx
stops: no method fixes a missing page or a server error. Thin text after a block is a challenge
stub, not the page, so `wfetch` exits 2 instead of returning it.

Results are cached under `~/.cache/webfetch` for 24 hours (`--no-cache`, `--max-age`); `--help`
lists the other flags.
