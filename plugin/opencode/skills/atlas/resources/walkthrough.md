# Standalone HTML Walkthrough

Copy a starter and make it your own. The finished explainer opens from
`file://` without a server, build step, or network access.

## Choose a Starter

- **editorial** (default): one page for a short, image-led explanation.
- **tabbed**: separate views for a map, walkthrough, and evidence.
- **canvas**: a map-first guide with a **Read | Map** toggle.
- **scrolly**: a scrolling narrative with a map beside the story.
- **doc**: a single-document Markdown reader with sticky **On this page** ToC and optional embedded maps.
- **multidoc**: a multi-document handbook with grouped sidebar, `⌘K` search, ToC, and optional embedded maps.

```sh
node <skill-dir>/scripts/init-explainer.mjs --list
node <skill-dir>/scripts/init-explainer.mjs --template tabbed my-explainer/
```

Edit `index.html` for the story and maps, `style.css` for presentation, and
`data.js` for media and steps. Open `index.html` directly in a browser and reload
after edits. Keep the whole folder when sharing it, including `assets/` and any
images or videos. Use relative paths and classic scripts: browser modules
and `fetch()` for local files can fail over `file://`.

Scaffolding refuses to replace an existing `index.html`. Use `--force` only
when you intend to replace the starter files, including edits to them.

## Write Maps in HTML

A `<script type="text/atlas-map" data-id="...">` block defines one React Flow
map. Use the [Markdown Atlas format](../assets/atlas/README.md#the-pages):
one fenced Mermaid flowchart, a `:::kind` on each box, quoted arrow labels, and
`## <box-id>` sections for what the details panel shows. In an explainer, `- Opens:` names
another block's `data-id`, not a Markdown file. A child map needs only its
script block. Where a map shows depends on the starter: in **editorial**,
**tabbed**, **doc** and **multidoc**, a `<div class="map-frame" data-map="id">`
shows the block whose `data-id` matches; **canvas** opens the first map block on
the page, and **scrolly** the block with `data-id="system"`, else the first.

````html
<script type="text/atlas-map" data-id="overview" data-title="Request path">
```mermaid
flowchart LR
  reader["Reader"]:::person
  intake["Intake"]:::service
  reader -->|"sends request"| intake
```

## intake
Checks incoming requests before handing them to the worker.
- Opens: intake-detail
</script>

<script type="text/atlas-map" data-id="intake-detail" data-title="Inside intake">
```mermaid
flowchart LR
  guard["Check request"]:::module
  queue["Queue"]:::store
  guard -->|"passes accepted request"| queue
```
</script>
````

In **canvas**, put the reading view's Markdown in a
`<script type="text/atlas-doc">` block. The **Read | Map** toggle switches
between that text and the graph. In **doc**, write one
`<script type="text/markdown" id="doc-source">` block; in **multidoc**, write
multiple `<script type="text/atlas-doc" data-group="..." data-id="..." data-title="...">`
blocks. Both **doc** and **multidoc** render Markdown with local
`assets/marked.min.js` and mount any `<div class="map-frame" data-map="id"></div>`
matching a `<script type="text/atlas-map" data-id="id">` block. An embedded map
runs wider than the text column, up to 1280px across the page, so it stays usable
beside its details panel; add `data-width="text"` to keep one inside the column.

## Add Screenshots, Steps, and Evidence

Follow the sample entries in the copied `data.js`; each starter shows the
fields it renders. Define each shot once in `EXPLAINER_SCREENS`, then reuse its
ID in a step or evidence entry:

- **Screenshots:** Set the image path, natural dimensions, and callout regions
  in image pixels. [Media prep](media.md) covers capture and the region format.
- **Steps:** In `EXPLAINER_STEPS`, give each step a short title and say what
  changed or why it matters. Pair it with a shot or a clip. In **tabbed**,
  `diagramLink.target` takes `<map-id>/<box-id>` to jump to a box.
- **Videos:** Use local MP4 and poster paths. Keep loops short and muted; where
  the starter supports chapters and captions, use timestamps in seconds.
- **Evidence gallery:** In **tabbed**, add gallery items to
  `EXPLAINER_EVIDENCE`. Give each item a title and enough context to tell
  what its image or video proves.

## Refresh After the Skill Updates

An explainer keeps the copies of the map engine and shared modules it was made
with. To take a newer skill's fixes, refresh them:

```sh
node <skill-dir>/scripts/init-explainer.mjs --refresh-assets my-explainer/
```

It replaces the map's runtime (React, React Flow, ELK, the map bundle, and
`atlas-map.css`, the map's styles), and the shared modules (`marked.min.js`, `explainer-base.*`, `explainer-docs.*`,
`explainer-shell.*`, `explainer-media.*`) that the page's `index.html` uses or
already has in `assets/`. It leaves your HTML, styles, data and media alone.

If the page's `<head>` doesn't link `assets/atlas-map.css`, add
`<link rel="stylesheet" href="assets/atlas-map.css" />` before `style.css`.
Explainers made before the map's styles moved into that file don't link it, and
their dotted arrows draw solid until they do.

## Verify Over `file://`

- Open the shared folder's `index.html` without a server or network. Check the
  console and network panel for errors, missing local files, or remote requests.
- Check desktop and 375px widths, light and dark themes, and visible keyboard
  focus. Scroll to lazy-loaded media before checking that it loaded.
- Exercise the controls the starter uses: map selection, drill-down and back,
  pan, zoom, fit and fullscreen (including Escape); tabs or **Read | Map**;
  step navigation, callouts, video playback and seeking, gallery filters and
  lightboxes. Check that links land on the right box or item.
- Compare names, claims, and relationships to their sources. Stamp the page
  with the version, date, or commit it describes.
