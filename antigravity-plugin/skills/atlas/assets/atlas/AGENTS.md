# Atlas engine

## Start here

- [map validation](check.mjs)
- [page and screen parsing](js/pages.js)
- [edge routing](js/routes.js)
- [layout](js/layout.js)
- [map details panel and legend](js/map-panel.js)
- [layout CLI](layout.mjs)
- [viewer server](server.mjs)

A viewer and a check for a project's atlas pages. The pages and the config are the
project's; this directory holds no content and names no project. [README.md](README.md) says how
to adopt it and lists the config; [example/](example/) is a working toy.

- This directory's source is the `/creative-writing-skills:atlas` skill in meridian-base: a project copies it unchanged,
  and the project's `check.mjs` fails when its copy differs from the installed skill's. Fix the engine there.
- Keep it free of project names: nothing here outside comments may name the project it is used in,
  its directories or its packages (the project's own paths belong in its `atlas.config.mjs`).
- [`pages.js`](js/pages.js) parses a page and has no DOM and no Node APIs, so `check.mjs` and the viewer read
  pages the same way. Change the page format there, in [`check-pages.mjs`](check-pages.mjs) and in the README together. A
  Mermaid `subgraph` is called a frame in code and reader-facing messages; `group` remains only a
  box kind, never the React Flow node type for a frame.
- [`index.html`](index.html) and `styles/` ([`map.css`](styles/map.css), [`page.css`](styles/page.css)) hold no content and no colors: they paint with `--map-*`
  roles only, which the config's `tokens.roles` maps to the project's tokens (a few are mixed from
  those in [`map.css`](styles/map.css) and [`page.css`](styles/page.css)). Where the page needs a color no role gives, add a role to the README's list and
  to every config (`example/` too); `check.mjs` fails a raw color here and an unmapped role.
- Read colors from `<html>`, not an element lower down, so the `--map-*` roles have resolved in
  the current theme.
- A repo path from the address bar goes through `fetchRepoEntry` ([`shell.js`](js/shell.js)), which checks the URL the browser
  will request. The server serves only what git tracks, as `text/plain` with `nosniff` and a
  `sandbox` CSP, never as HTML or SVG; `POST /atlas/positions` accepts only git-tracked pages under
  `pagesDir` and rewrites only `%% at` lines inside the mermaid block. Don't widen that.
- To bump a library in `vendor/` (React, ReactDOM, `@xyflow/react`, `elkjs`, `marked`), replace the file,
  update every path that names its version, and rerun the skill's `scripts/bundle-map.mjs` (writes
  `../explainer/atlas-map.js`). React stays on 18 (19 has no UMD build).
- Expandable content, the mobile sidebar included, overlays what is already there; only a split the
  reader drags, such as the details panel, may resize its neighbor. The router in [`routes.js`](js/routes.js) keeps
  every arrow clear of boxes, frame titles and borders and every label on its own arrow; a dragged frame
  must not enclose an unrelated box. A frame is derived from its members whenever the map is drawn, never
  saved as layout of its own.
- Layout never depends on the drawing area's size, so resizing the window moves nothing. How layout,
  saved `%% at` positions and the opening view work: [`.context/CONTEXT.md`](.context/CONTEXT.md#map-layout).

Run `node --test` in this directory after a change to [`routes.js`](js/routes.js), [`route-grid.js`](js/route-grid.js), [`frames.js`](js/frames.js) or
[`layout.js`](js/layout.js): `test/routes.test.mjs` is what "a correct route" means and fails on any page of `example/` or of
the atlas in `ATLAS_CONFIG` when set (a project runs `ATLAS_CONFIG=<its config> node --test tools/atlas`). Add a property to the test before relying on it.
The tests use only Node's built-in `node:test` and `node:assert`, and the engine has no dependencies, so nothing needs installing and no package manager is involved.

The engine follows Biome (2-space indent, 100 columns, recommended rules); `vendor/` is generated or third-party and stays out of it.

How the viewer, routing and server work: [`.context/CONTEXT.md`](.context/CONTEXT.md).
