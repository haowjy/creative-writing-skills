# Archived copies

For a dead or paywalled page when a past snapshot will do. Check the snapshot's date; scripts,
images and interactive parts are often missing.

```bash
curl -sS "https://archive.org/wayback/available?url=example.com" | jq '.archived_snapshots.closest'
wfetch "https://web.archive.org/web/20240101/https://example.com/page"   # nearest to that date
wfetch "https://archive.ph/newest/https://example.com/page"              # archive.today
```

`https://web.archive.org/web/*/example.com*` lists every snapshot of a site.
