# Fetch setup

`wfetch` needs `curl` and `uv`; with only those it fetches over plain HTTP. Each other method is
optional. `scripts/install` with no flags reports which work and prints the command for each
missing one. Keys go in the user's environment or the installer's flags, never in a repository.

| Method or service | Adds | Cost | Setup |
|---|---|---|---|
| `http` | Fast fetch with Chrome's TLS fingerprint | free, local | nothing: `uv` installs its packages on first run |
| `browser` | JavaScript-rendered pages | free, local; ~150 MB per page | Node, then `scripts/install --browsers` (Playwright's Chromium) |
| `stealth` | Pages behind Cloudflare's "Just a moment…" check | free, local; 0.5–1 GB RAM | Docker, then `scripts/install --start-flaresolverr`, or `--flaresolverr-url URL` for a server the user already runs |
| `jina` | Rendering from a different IP | free, rate-limited | none; a free key raises the limit: `scripts/install --jina-key KEY` (key from <https://jina.ai/api-dashboard/>) |
| `agent-reach` | Social sites and YouTube through a signed-in browser | free | `agent-reach.md`; the user signs in each channel |
| `tinyfish` | Last try, from a different IP; also a hosted search | free up to an allowance, or billed per call on a paid plan | `tinyfish.md`; `wfetch` uses the key `tinyfish auth set` saves, or `TINYFISH_API_KEY` |
| Paid scraping APIs | Hardest targets, batch crawls | per request | `fetch-paid.md` |
| Archives | Dead or paywalled pages | free | nothing |
