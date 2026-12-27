# How `wfetch` picks a method

It tries methods in order and stops at the first that returns the page; `--strategy` picks where
to start (default `auto` starts at `http`; `browser` forces rendering). A plain fetch gets most
pages, including Royal Road and Webnovel, in about a second, and some sites block the headless
browser but not a plain fetch.

| Method | What it does |
|---|---|
| `http` | `curl_cffi` with Chrome's TLS fingerprint, no JavaScript |
| `browser` | Headless Chromium via Playwright; keeps a per-site profile so a solved Cloudflare check is reused |
| `stealth` | FlareSolverr; never used on arXiv, PubMed Central, Europe PMC, Reddit or X |
| `jina` | Jina Reader, rendering from a different IP |
| `tinyfish` | TinyFish, rendering from a different IP; only with a key (`tinyfish.md`), and never on the sites above |

To change the order, set `WFETCH_ORDER` in the environment or in `~/.config/webfetch/env`, such as
`WFETCH_ORDER=http,tinyfish,browser`; a name left out is off.

A block (401/403/429, Cloudflare) or almost no text (`--min-chars`, 400) escalates to the next
method. A plain page under 2,000 characters may be only a JavaScript app's shell, so `wfetch`
renders it too and keeps the longer one. A 404/410 stops, and so
does a 5xx that a browser gets too. Thin text after a block is a challenge
stub, not the page, so `wfetch` exits 2 instead of returning it.

`trafilatura` extracts the article. On lists and indexes it can drop nearly everything, so when it
keeps under 30% of the visible text, `wfetch` converts the whole page, menus and notices included.
Plain text and JSON come back as they are.

Results are cached under `~/.cache/webfetch` for 24 hours (`--no-cache`, `--max-age`); `--help`
lists the other flags.
