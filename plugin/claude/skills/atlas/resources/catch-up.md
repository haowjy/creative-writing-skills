# Catch-Up Atlas

A catch-up page is a living page you keep current while the work runs, so the
reader can catch up whenever they look without being interrupted and answer
your questions on the page itself. Other atlas forms describe a moment; a
catch-up page describes now.

Shape the sections and layout around what the work needs. For optional
suggestions on sections, tables, and a companion history page — one way that
works well, to adapt or drop — see `resources/catch-up-patterns.md`.

## Start It

```sh
node <skill-dir>/scripts/init-explainer.mjs --template catch-up <dir>
```

Put it in a folder for the work, replace the sample content (the page text,
any map, `<title>`, and the `claude:search` meta), and give the reader its
`index.html` path once. The page is one Markdown block
(`<script type="text/markdown" id="doc-source">`) rendered like the **doc**
starter, so maps, tables, and code work as `resources/walkthrough.md`
describes. For a chart, write an inline SVG or a table; the page has no
charting library.

## How the Template Works

The starter's script (`assets/catch-up.js`) and stylesheet (`style.css`) read a
few HTML conventions inside the Markdown source. Leave blank lines inside any
`<div>` or `<details>` so its body renders as Markdown.

### Interactive items (`.item`)

Any question, input, or task the reader can respond to on the page is a
`<div class="item">`:

```html
<div class="item" data-id="cutover-order" data-options="EU first | All regions at once"
     data-group="Export" data-updated="2026-12-08T15:40">

### Cut over all regions at once, or EU first?

**Recommendation: EU first.** The extra day costs nothing against Thursday.

<details class="fold">
<summary>2 options and their costs</summary>

Background and tradeoffs.

</details>

</div>
```

- `data-id` keys the item in the reader's answers. Keep it once set, and never
  reuse one for a different question.
- `data-options` lists the clickable answer buttons, split on `|`. Without it,
  the item offers **Done**. Every item also has a note box.
- `data-group` is optional; it tags the item for grouping.
- `data-done="2026-12-08T15:40"` marks an item resolved.

What the page adds automatically:

- **Collapsed answered section** after the open items (**Answered (N)**)
  holding items marked `data-done` or already saved as answered on an earlier
  load. Answering an item mid-visit leaves it in place until the next load.
  Because it is a native `<details>`, find-in-page still opens it on a match.
- **Group select** on the heading row above the first item when two or more
  groups each have open items. Filtered-out items use `hidden="until-found"`,
  so find-in-page still reaches them.
- **Open count** in the top bar, linked to the first open item. An item counts
  as answered once its answer is saved to `answers.json` (or the artifact
  database) or marked `data-done`; picking an option or typing a note before
  saving leaves it open.
- **Inline fold toggle:** a `<details class="fold">` placed right after a
  paragraph gets its toggle appended to the end of that paragraph rather than
  taking a row of its own.

### Layout and maps

The "On this page" outline shows only on pages with 6+ top-level sections and
no `.timeline`; shorter pages center the reading column with no empty side
columns. Embedded maps start with the details side panel closed and open it
when a box is clicked.

### Request entries (`.request`)

`<div class="request">` styles an entry in a compact list separated by rules,
full width. With a `<div class="before">` and `<div class="now">` inside, the
pair sits side by side on wide screens (with a vertical hairline divider) and
stacks on a phone with hanging labels. Headings inside `.item`, `.fold`, and
`.request` stay out of the "On this page" outline.

### New-since-last-visit stamps (`data-updated`)

Set `<body data-updated="...">` to local time (`2026-12-08T15:40`), and put
`data-updated` on any item or block you changed (wrap a changed section's text
in `<div data-updated="...">` with blank lines inside). The page compares those
stamps with the version the reader last loaded in their browser, tints newer
ones, and adds a small "New" label on non-item blocks.

### Copyable inline code

Any inline code outside a map copies to the clipboard on click — useful for
paths, ids, and branch names.

## Read the Reader's Answers

The reader answers on the page. In Chrome and Edge, their first **Save** asks
for the page's folder, and each answer after that saves automatically to
`answers.json` beside `index.html`. Other browsers download `answers.json`
instead, and the reader moves it there. The file maps each `data-id` to the
chosen option, the note, and when they answered:

```json
{
  "cutover-order": {
    "question": "Cut over all regions at once, or EU first?",
    "option": "EU first",
    "note": "Wednesday, not Tuesday",
    "at": "2026-12-08T18:20:11.000Z"
  }
}
```

An entry with no option and an empty note is a withdrawn answer. Read
`answers.json` before updating the page or asking the reader anything, act on
unanswered replies, and mark those items resolved (`data-done`). Never write to
`answers.json`: it belongs to the reader.

When your tools can publish claude.ai artifacts, the reader can open the page
on their phone and answer there: `resources/catch-up-artifact.md` covers
publishing, republishing, and reading answers from the artifact database.

## Check It

After a change to the page's structure or a map, open `index.html` (and
`history.html` if you keep one) over `file://` and check the console, the open
count, and any map you touched. A map drops any line its format rejects (such
as an arrow without a quoted label), and the console names each one with its
line.
