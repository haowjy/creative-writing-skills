# atlas internals

## Start here

- [map validation](../check.mjs)
- [page and screen parsing](../js/pages.js)
- [edge routing](../js/routes.js)
- [layout](../js/layout.js)
- [viewer server](../server.mjs)

How the viewer and server work, for changing them. The rules an edit must keep are in
[AGENTS.md](../AGENTS.md); adopting the engine and the config are in [README.md](../README.md).

## The viewer

- [`index.html`](../index.html) is the only page. It holds no content and no colors: the server ([`server.mjs`](../server.mjs))
  hands it the project's config at `/atlas/atlas.config.mjs` and every repo file at `/atlas/repo/<path>`.
- No build step; ES modules in [`js/`](../js). [`pages.js`](../js/pages.js) parses a page and has no DOM and no Node APIs, so
  [`check.mjs`](../check.mjs) and the viewer read pages the same way: change the format there, in [`check-pages.mjs`](../check-pages.mjs), and in
  the project's README together. [`config.js`](../js/config.js) is the project's config as the viewer uses it (the one place
  that imports it). [`markdown.js`](../js/markdown.js) renders Markdown and Mermaid and turns every link into a `#` route (or
  a GitHub URL when the dev server wouldn't show the file); [`files.js`](../js/files.js) paints what the doc view shows for a
  path (Markdown, a directory listing, an image, or text as numbered lines); [`app.js`](../js/app.js) is the router (nav,
  history, the current view and full-window docs); [`chrome.js`](../js/chrome.js) owns the sidebar and top bar.
  [`search.js`](../js/search.js) owns the box index and hands the chosen box back to the router, using [`palette.js`](../js/palette.js) (shared with the standalone explainer bundle).
  [`map.js`](../js/map.js) draws a level page
  (React Flow; [`layout.js`](../js/layout.js) places the boxes, [`frames.js`](../js/frames.js) is the frames' geometry, and [`routes.js`](../js/routes.js) with
  [`route-grid.js`](../js/route-grid.js) draws the arrows and places their labels, all without DOM); [`journeys.js`](../js/journeys.js) is the journeys; [`dom.js`](../js/dom.js) holds config-free DOM helpers (`el`, `adjustablePanel`, `copyText`) shared with the standalone explainer bundle; [`shell.js`](../js/shell.js) adds persisted panel state, theme and fetching.
- **Routes** are the URL hash: `#<level>[/<box>]`, `#flows/<flow>` (a flow, under Journeys), `#machines`,
  `#dependencies`, `#journeys[/<journey>[/<step>]]`, `#doc/<encoded path>[/<fragment>]`. A route is a history
  entry, except choosing a box or a journey step. `#doc/` opens any repo path full window over the page:
  Markdown rendered (the fragment is a heading id), a directory as its tracked entries, an image, any other
  text with line numbers (`L12` highlights a line). Back (the button or the browser's) steps back through the
  docs and ends on the page and box the reader came from, with the map's zoom and the Read scroll as they were.
  `history.state.docs` counts the `#doc/` entries opened since the last page route; Escape and × close them all.
- **Read | Map** is a per-reader choice kept in `localStorage`. Read is the page as Markdown, with the
  Mermaid block drawn by Mermaid; a click on a diagram box scrolls to its `##` section. Map is
  [`map.js`](../js/map.js): the parsed boxes, arrows, notes and frames drawn with React Flow, boxes sized by their
  text. [`map-panel.js`](../js/map-panel.js) owns the details panel and legend. The breadcrumb takes no row: on the map it
  floats over the top-left corner, in Read it is the first line of the article. Opening a page and going up
  animate a zoom when motion is allowed; Escape goes up to the parent. A level may put
  `- View: <kind>` before its Mermaid block; the value is shown beside the title and changes nothing else.
- A flow's participants are clickable (`resolveParticipant` in [`pages.js`](../js/pages.js), shared with the check): they open the box on the map (they set the view to Map).
- The nav is the README's `## The pages` list plus the entries the config's `nav` names. Docs appears in the left sidebar when `documents` is configured.
  Every other level page is reached by a box's `Opens`; `loadLevelPages` in [`pages.js`](../js/pages.js) builds the set and each page's
  breadcrumb trail, and the viewer and [`check.mjs`](../check.mjs) both call it.
- [`tokens.mjs`](../tokens.mjs) serves the config's `tokens.roles` at `/atlas/tokens.css` as `--map-<role>: var(<token>)`,
  after the token files' blocks. `--map-muted`, `--map-surface-subtle`, `--map-ink-2`, `--map-ink-subtle`, `--map-warning-tint`, `--map-scrim` and `--map-shadow-lg` are mixed from
  roles in [`map.css`](../styles/map.css) (shared with the explainer starters as `assets/atlas-map.css`, along with the `.cmd-*` palette styles).
- **Screens** ([`screens.js`](../js/screens.js)): the config's `screens` manifest is fetched once at start (`loadScreens`; none if
  the config has none; a manifest that doesn't load or parse is logged to the console and each `Shot` shows a
  "Screenshot unavailable" note in its place, not a blank). `shotCrop` is a CSS background crop of a region (percentages, so it scales with its
  holder), used under a box's section in Read view, in the Map panel and in a journey step card; `shotView` is
  the panel's full screen with each region outlined, numbered and linked to its `map` box, the pointer or focus
  lighting one. `resolveShot` in [`pages.js`](../js/pages.js) is shared with the check. Boxes on the Map stay text-only: a
  thumbnail would change [`layout.js`](../js/layout.js)'s box sizes.
- A dotted arrow (`handedIn` in [`pages.js`](../js/pages.js)) is drawn with the `is-handed-in` class (dashed).
  [`imports.mjs`](../imports.mjs) is what `arrows.imports` (README) checks against: it resolves a workspace package
  specifier through its `package.json` `exports` (else `main`) and follows `export ... from` lines by the names
  imported, so an import reaches the file that defines a name, not every file a barrel lists (`export *`
  passes a name on only from a module that has it, and a cycle of them ends); `reached` on each import is
  that list.
- The theme toggle sets the config's `tokens.dark` attribute on `<html>`; with no choice pinned it
  follows the system.
- React, ReactDOM, `@xyflow/react`, `elkjs` (`vendor/elk-0.10.0.bundled.js`), and `marked` load from [`vendor/`](../vendor), the same files the
  explainer starters copy. A page published as a claude.ai artifact can't ship them, so
  `scripts/publish-artifact.mjs` points its copies of the page's HTML files at the pinned CDN builds in `init-explainer.mjs`'s `cdn`
  table, with `integrity` hashed from these files. The viewer and an explainer opened from disk share the map renderer, details panel
  and [full-screen controller](../js/fullscreen.js). Mermaid loads from the CDN in [`js/markdown.js`](../js/markdown.js),
  pinned with its `sha384`. `@xyflow/react`'s UMD build wants a `jsxRuntime` global, which
  [`js/jsx-runtime.js`](../js/jsx-runtime.js) maps onto React.

## Map layout

- [`layout.js`](../js/layout.js) is async and uses ELK layered (`vendor/elk-0.10.0.bundled.js`). It honors the page's
  `flowchart` direction, gives numbered arrows higher straightness and direction priority, sizes arrow
  labels with the level's `labelSize`, and passes note links as edges so a note sits near its box.
- Frames are ELK compound nodes (`elk.hierarchyHandling: INCLUDE_CHILDREN`, padded by `frames.js`'s
  offsets), set only on a page with frames: it turns off ELK's packing of unconnected boxes into rows.
  A frame is computed from its members on every render, so it follows a drag or saved positions; if a
  dragged frame would enclose a non-member, its outline breaks into member outlines.
- A page whose plain layout is a strip (`STRIP`: longer than 1600px along its flow and more than 4 times
  its breadth) is laid out again with wrapping toward a 1.6 shape, so a long chain becomes rows. The
  bounds are fixed, not the drawing area's, so a resize never moves anything.
- **Saved positions:** a page's `%% at <id> <x> <y>` lines reach `layoutLevel` as `level.authored`. When every
  box has one, ELK is skipped; otherwise `withAuthored` keeps them and puts each other box at ELK's place if
  that is clear (`AUTHORED_GAP` around placed boxes, no frame enclosing a non-member), else at the nearest
  clear spot to its linked or frame-mate boxes. [`layout.mjs`](../layout.mjs) runs the same layout from the
  command line, with box sizes from `estimateNodeSize`/`estimateLabelSize` (shared with `check.mjs` and the
  routing test).
- **Reader drags** go to `localStorage` per page when a drag ends, and win when every box has one. Reset
  layout clears them, returning to the page's saved positions, else ELK. The legend's "Save layout" posts
  the current positions to `POST /atlas/positions`, syncs `page.mermaid.positions` and clears
  `localStorage`; over `file://` (starters) it is "Copy box positions".
- **Opening view** (`fitLevel` with `readable: true`): the whole level fits in `freeArea` when that stays at
  or above `READABLE_ZOOM`. Otherwise it opens at `READABLE_ZOOM` at the start of the level: on each axis
  the layout is centered if it fits, else starts at the free area's edge; when the first numbered box
  isn't visible there, the view moves to bring it to the leading edge, never past the layout's far end
  (on an RL or BT page step 1 is at the right or bottom end). On a phone (below 720px) it fits the
  whole level instead, below `READABLE_ZOOM` if it must: a readable crop there shows a box or two and
  hides that the map goes on. Before that fit, each level open sets `--map-fit-height` on the
  `.map-workspace` to the height the level needs at the zoom its width allows (`publishFitHeight`:
  the width fit, no lower than `READABLE_ZOOM` off a phone); the embedded starters' CSS clamps the
  frame to it at every width, so a short map gets a short frame, and a map taller than the clamp is
  fitted whole on a phone. A `ResizeObserver` reruns both when the width crosses the phone breakpoint
  (the media query's change event fires before the frame is laid out at the new width); other
  resizes keep the reader's view. Full-stage maps (canvas, scrolly) ignore the height. The Fit button
  always fits the whole level.

## Arrow routing

[`routes.js`](../js/routes.js) (arrows, labels) and [`route-grid.js`](../js/route-grid.js) (grid and search) turn boxes, frames and arrows into
polylines, as plain data with no DOM; `routeLevel` adapts a page. Orthogonal connector routing in the
manner of libavoid (Wybrow, Marriott and Stuckey, "Orthogonal connector routing"), written here
because libavoid is LGPL C++/WebAssembly; JointJS's manhattan
router, a grid A*, has the same search but no separation, which is why it overlaps shared lanes.

- Nodes sit every 8 px (wider on a huge drawing) at absolute multiples of the pitch. A node is free
  unless it lies inside a box inflated by `CLEAR` (12 px), a frame title inflated by `FRAME_CLEAR`
  (8), or an earlier label. Horizontal moves are refused within `FRAME_CLEAR` of a frame's
  horizontal border, vertical ones near a vertical border, so a border is crossed squarely and
  never run along. An arrow's own two boxes are open only in the strip straight out of each side
  (the stub): the way out and in is perpendicular, ports are the lanes of that strip, clear of the
  corners.
- A* over (node, direction): cost is length, 40 per bend, a surcharge for crossing an arrow (more for
  a numbered one) or a frame border, nearness to boxes (so lanes center in a gap) and an adjacent
  occupied lane. A route can only step on free nodes, so it keeps the clearances with no repair pass.
- Arrows go one at a time, the numbered path first, then shortest first. A routed arrow holds its
  nodes: a later arrow may cross it but never shares a lane or bends on it, so parallel arrows are at
  least one pitch apart, and ports on a side spread without a rule for it.
- An arrow is committed with a label: a straight run of its route where the label rect keeps `CLEAR` from
  boxes and touches no title, border, other label or other arrow. With none, the route is rebuilt to
  pass through a run of its own: candidate runs, nearest the direct way first, each routed to and from. A candidate whose route would double back over its own nodes (a port off the run's line) is skipped.
  The label then holds its rectangle against later arrows. Routes do not change when a box is selected;
  the viewer only hides the labels of unselected boxes' arrows.
- An arrow that finds no route, or no label place (a crowded box walled in by earlier arrows and
  labels), is routed again first, up to five passes; the best pass stands. Boxes drawn over each other
  have no route: the arrow is a straight line and `exact` is false.
- Spacing is layout's job: frames stand 26 px (40 above) off their members and boxes in a frame are
  34 px apart ([`frames.js`](../js/frames.js), [`layout.js`](../js/layout.js)), enough for one lane between.
- [`test/routes.test.mjs`](../test/routes.test.mjs) is the definition of correct (properties in its header), run on every page of the
  example atlas and a project atlas (`ATLAS_CONFIG`) laid out and with each box dragged, and on seeded random cases.
  Not guaranteed: a box with more arrows than its sides have lanes, many labels in a small area, boxes
  overlapping. The test generates no case with more than two arrows per box on average.

## Validation

[`check.mjs`](../check.mjs) assembles the project checks. `runCheck(configFile)` returns the
diagnostics and summary without printing or exiting; only the CLI does that.
[`check-pages.mjs`](../check-pages.mjs) validates page format and cross-page links.
[`check-dependencies.mjs`](../check-dependencies.mjs) matches dependency rules against their
documented breaks. It shares the import scan under box Paths with the arrow check, but reads
file-rule directories separately so imports outside box Paths don't affect unit rules.

## The server

[`server.mjs`](../server.mjs) is one function, `createAtlasServer(configFile)`, behind both [`vite-plugin.mjs`](../vite-plugin.mjs) and
[`serve.mjs`](../serve.mjs). Repo files are served under `/atlas/repo/` only if `git ls-files` lists them (new unignored files in
the pages directory too, so a page opens before it is added); the list is re-read every two seconds. Text goes out as
`text/plain` (Markdown as Markdown, CSS as CSS) with `nosniff` and a `sandbox` CSP, never as HTML or SVG;
binary files are refused; a symlink must point at a file that would be served. `serveSource: false` in the
config narrows it to the pages directory and the config's `docs` globs (the check then requires the screens
manifest and its images to match them). `POST /atlas/positions` requires a same-host `Origin` and `application/json` content type, accepts only git-tracked `.md` pages under
`pagesDir`, validates every box id, finite bounded coordinate, and that no currently saved box is omitted, and rewrites only
`%% at` lines inside `parsePage`'s mermaid block range via `replacePositionLines`.
