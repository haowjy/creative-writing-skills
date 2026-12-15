# Publish a Catch-Up Page as a Claude Artifact

When your tools can publish claude.ai artifacts (`publish_files`,
`declare_capabilities`, `get_artifact`, `db_list`), a catch-up page can be a
private artifact the reader opens on their phone and answers there. Published, the page saves
answers to the artifact's database instead of `answers.json`; the local copy
still saves to `answers.json`. You republish to the same link after each
update.

## Record the Link

Keep the artifact's slug and URL in `artifact.json` beside the page's
`index.html`, so a later session republishes to the same link instead of
making a new one:

```json
{ "slug": "<slug>", "url": "<url>" }
```

Read it before you publish: with a slug there, republish; without one,
publish for the first time.

## Prepare the Files

Before the first publish, replace the starter's `<title>` and its
`<meta name="claude:search" content="...">` with this page's: the title is
the page's heading, and the description is two to four plain sentences on
what the page is, naming no person or private detail. The script below
refuses a page without the meta tag, but not one that still carries the
starter's.

The page's vendored libraries are too large to publish, so each published
HTML file (`index.html` and `history.html`) is a copy that loads them from
pinned CDN builds:

```sh
node <skill-dir>/scripts/publish-artifact.mjs <page-dir>
```

It prints the files to publish, `[{ "as": served path, "path": local file }]`:
those copies, and the page's own files as they are. Run it again before
each publish, since the copies are only rebuilt when you run it. Read
every file you pass to `publish_files` in full before the call, as the
publishing tool requires: on a first publish that is every printed file, on
an update only the ones you name.

## First Publish

1. Publish the printed files with `publish_files`, with no slug, the page's
   title and a one-word icon.
2. Declare the database with `declare_capabilities`, passing the slug and
   the version the publish returned as `base_version`:

   ```json
   { "db": { "rules": [{ "path": "answers", "read": "admin", "write": "owner" }] }, "user": {} }
   ```

   Only the owner can write answers.
3. Write `artifact.json`, and give the reader the URL once.

## Each Update

After you update the page, run the
script again and republish with `publish_files`, passing the slug from
`artifact.json` and the artifact's current version as `base_version`, and
naming only the files that changed (usually `index.html`, and
`history.html` when a chapter changed); the files you leave out stay as
published. The current version is in the last publish's
result, or from `get_artifact` with the slug in a new session. Don't store it
in `artifact.json`: anyone's publish makes it stale. Republish whenever the page
changes: unsent notes and open state survive a republish in open viewers.

## Read the Answers

Each answer is a document `answers/<data-id>` with the same fields an
`answers.json` entry has: `question`, `option`, `note` and `at`. Read them
with `db_list` on the `answers` collection, and read `answers.json` as well:
the reader may have answered on either copy. Where both hold an answer to
one item, the later `at` wins. As with `answers.json`, never write to the
database: the answers are the reader's.
