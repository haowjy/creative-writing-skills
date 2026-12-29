# atlas

A viewer and a check for an atlas: Markdown pages with one Mermaid diagram each, so they read on
GitHub and in an editor as they do in the viewer. The viewer draws each page as a clickable map
you drill down through, renders Markdown, journeys and state machine pages, and opens every file
in the repo inside itself. The check fails when the pages break: a link or a box's page that is
gone, a box with no section. For a codebase, config keys turn on checks against the code: a
path that is gone, a service with no page, a directory no box covers, an arrow with no import
behind it, a dependency break nobody wrote down.

[example/](example/) is a working toy: a config, two level pages, a journey and a fake source
tree. Read it first.

```sh
node check.mjs example/atlas.config.mjs
node layout.mjs example/atlas.config.mjs   # print ELK %% at positions
node serve.mjs example/atlas.config.mjs    # http://localhost:4848/atlas/
```

## Adopting it

1. Install this directory from a meridian-base release; don't copy it. v0.35.29 is the first that
   installs. To upgrade, change the tag. Adding it to a `package.json` needs pnpm 11 or later: pnpm 10
   leaves the folder out of its lockfile, so a clean install gets the whole repository and no engine.

   ```sh
   pnpm add -D "@haowjy/atlas@github:haowjy/meridian-base#v<version>&path:/skills/atlas/assets/atlas"
   ```

   It adds the commands `atlas-md-check`, `atlas-md-layout` and `atlas-md-serve`. A project without a
   `package.json` runs them with the same address:
   `pnpm --package="github:haowjy/meridian-base#v<version>&path:/skills/atlas/assets/atlas" dlx atlas-md-check <config>`.
2. Write `atlas.config.mjs` and the pages beside each other, in the directory the config's
   `pagesDir` names. Start from `example/`: `example/architecture/` shows each kind of page, and "The pages"
   below gives the format in brief.
3. Serve it. With Vite, in `vite.config.ts`: `plugins: [atlasPlugin("<path to atlas.config.mjs>")]`,
   imported from `@haowjy/atlas/vite-plugin.mjs` (dev only; a build never includes it). Without Vite,
   `atlas-md-serve <config> [port]`. The viewer is at `/atlas/`.
4. Add a check script: `"check:atlas": "atlas-md-check <path to atlas.config.mjs>"`, and put it in
   the project's gate.

## The pages

`README.md` in the pages directory lists the top-level pages under `## The pages` as
`- [Label](page.md)`; the first is the home page. Any level page a box's `Opens` names is a child, drilled into from
that box, with a breadcrumb. Besides level pages the directory may hold:

- `journeys/index.md` and one page per journey (`nav.journeys`; a step is a `##` heading with `Does:`, `Sees:`,
  `- Map:` and `- Shot:` lines, as in `example/architecture/journeys/`), `flows/index.md` and one sequence
  diagram per flow, each linked from a journey step's `Map` line;
- `dependencies.md` (`nav.dependencies`): the rules, and a table `| from | to | rule | example file |` of
  the places the code breaks them, one row per break; with a file rule, a second table
  `| file | imports |`, one row per importing file and module (the rule is named in the section heading;
  with several file rules a third column `rule` says which). `example/architecture/dependencies.md` shows both.

A level page may begin with `- View: <kind>` before its Mermaid block. The viewer shows the value beside the page title; it is descriptive only and may be any non-empty value.

A level page is a `flowchart` (`flowchart LR|RL|TD|TB|BT`; layout follows the header's direction). When a
diagram gets hard to follow (often somewhere past a dozen boxes, sooner with many arrows), move part of it to
a child page that a box `Opens` instead of drawing one huge diagram. Each box is
`id["name<br/><small>role</small>"]:::kind`, with a `## id` section after the diagram:

```markdown
## api

The only service. Its routes take a request and its store keeps what they are given.

- Kind: service
- Paths: `services/api`
- Keys: `API_TOKEN` (signs a post's id)
- Opens: [api](api.md)
```

The first paragraph is the one-line sub the details panel shows; prose after the items is depth. Items, one
per line, several values separated by commas:

| item | holds |
|---|---|
| `Kind` | required; must equal the box's `:::kind` |
| `Paths` | backticked repo paths the box stands for |
| `Opens` | a link to the child page this box drills into; that page becomes its child in the tree |
| `See` | a link to a page or box elsewhere, without making it a child (required on a `context` box) |
| `Docs`, `Machines` | links to docs and state machine pages about the box |
| `Breaks`, `Drift` | free text: a dependency rule it breaks, a place docs and code disagree |
| `Keys` | free text: the credentials it holds (env vars, secrets, tokens) |
| `Shot` | `<shot>` or `<shot>/<region>` from the config's `screens` manifest |

Kinds: `person`, `client`, `service`, `store`, `external`, `files`, `domain`, `feature`, `module`, `package`,
`context`, `group`, `note`. A `note` box takes no section; join it to one box with `note -.- box`.
Arrows are `a -->|"1. sends it"| b` (`<-->` for both ways); numbered ones are the
main path. A dotted arrow, `a -.->|"is handed the store"| b`, is a dependency handed in (a port, a callback),
drawn dashed in the Map. With `arrows.imports`, a solid arrow between two code boxes (`domain`, `feature`,
`module`, `package`) needs a value import behind it, not a type-only one; draw a dependency through types
alone dotted too (`a -.->|"takes the Row type of"| b`), with the label saying which. `check.mjs` names each
solid arrow that has no import.

A level may frame boxes that belong together with a labeled Mermaid subgraph. In the viewer it is a **frame**, not a box. Declare each
member box inside `subgraph id["Label"]` … `end` (not again outside it); arrows may stay outside. Frames
don't nest:

```mermaid
subgraph records["Recorded things"]
  input["Input<br/><small>immutable bytes</small>"]:::store
  output["Output<br/><small>made by a job</small>"]:::store
end
```

Frames are structural boundaries, not boxes: they need no `##` section and cannot be the endpoint of an arrow.
The parser and check reject an unreadable or unclosed subgraph, an empty frame, duplicate ids, and a frame
member that is not a box. Layout keeps a frame's members together and unrelated boxes outside, and the frame follows its members
when they move. Keep frames for a real boundary or collection of parts, not decoration.

**Box positions.** ELK places a page's boxes automatically, following the `flowchart` direction, keeping
frames together and keeping numbered arrows straight. A page that needs a hand arrangement carries its own
positions: one `%% at <box id> <x> <y>` line per box inside the Mermaid block, after the diagram (Mermaid
reads `%%` as a comment, so Read view and GitHub ignore them):

```mermaid
  %% at writer 0 0
  %% at api 330 0
  %% at db 660 0
```

`x` and `y` are whole numbers: the box's top-left corner in pixels at zoom 1. A box is about 190 wide and 60
to 80 high, so steps of 330 across and 130 down leave room for a label. A box without a line is placed by
ELK around the placed ones. The check fails a line naming no box on the page, a repeated id, a malformed
line, overlapping boxes and an arrow the router can't route, naming the page and box ids to move.

Three ways to write them: drag boxes in the viewer and press "Save layout" in the legend (it writes the
lines into the page through the dev server); run
`atlas-md-layout <config> [page...] [--write] [--only-missing]` for ELK's positions as a
starting point; or edit the numbers by hand and rerun the check. A reader's own drags stay in their
browser and win over the page's positions until they press Reset layout.

A journey step's `Shot` item fills the step card with the screenshot.

## The config

`atlas.config.mjs` default-exports a plain object. The browser imports it too, so it holds data only: no
functions, no imports. Paths are repo-relative; a glob's `*` is one path segment and `**` any depth (`docs` globs only: `coverage`, `services`, `imports.workspaces` and dependency rules take `*` alone, and the check fails on a `**` there).

| key | meaning |
|---|---|
| `title` | the viewer's title |
| `root` | the repository root, relative to the config file |
| `repo`, `branch` | "on GitHub" links: `https://github.com/<repo>/blob/<branch>/<path>` |
| `pagesDir` | the directory with README.md, the level pages, `journeys/`, `flows/` and the dependencies page |
| `tokens` | optional: the colors, from the project's own design tokens; without it the viewer uses the engine's neutral `default-tokens.css`. `files: [{ file, blocks }]`: the custom properties of each listed block (a block is taken when one selector in its list is in `blocks`; `@theme` or `@theme static` takes a Tailwind `@theme` block, served as `:root`). `dark: { attribute, value }`: what the viewer sets on `<html>` for the dark theme, which a dark block's selector must match. `roles: { <role>: "--token" }`: `styles/page.css` paints with `--map-<role>` only, and each role is served as `--map-<role>: var(--token)`. The roles are `background`, `foreground`, `card`, `quiet` (secondary text), `border`, `border-subtle`, `focus`, `link`, `danger`, `danger-tint`, `warning` and `sans` (the font); the check fails a role the page uses and the config doesn't map, a role the page doesn't use, and a token the files don't define |
| `screens` | optional: the repo path of a JSON manifest of screenshots, `{ "<shot>": { image, width, height, title, regions: [{ id, label, x, y, w, h, map?, code? }] } }`. `image` is relative to the manifest, the bounds are pixels of the image, `map` is a viewer route `<page>/<box>` (the page's file name without `.md`, a box id) and `code` a repo path. A `Shot` item needs it. With `serveSource: false`, `docs` must match the manifest and the images |
| `arrows` | optional: `{ imports: true }` holds each solid arrow between two code boxes to a value import: some file under the from box's source imports, by value, a file under the to box's source (either way for `<-->`; type-only imports and tests don't count). A box's source is its Paths, a reference box that `Opens` another page included (give it the Paths of what it stands for). A solid arrow whose code end has no source files fails: give that box Paths, or draw the arrow dotted. An import reaches the files that define what it names: a workspace package (`imports.workspaces`) specifier resolves through its `package.json` `exports` (else `main`), and `export * from` / `export { x } from` lines are followed by name, so a box holding one file of a package passes only when the importer names something that file defines. A default import is the name `default`; a namespace import (`* as ns`) is given every file the module re-exports; a name the reader can't trace stays with the module imported, so only a box holding that file passes. A box holding the whole package passes for any value import of it. The `exports` reader takes a string, else the first of the conditions `import`, `default`, `types`; a target it can't find leaves the import at the package directory, which also fails safe |
| `services` | optional: `{ glob, page }`. Each directory matching `glob` needs a box on `page` whose Paths are inside it and whose Opens is the page named after the directory |
| `coverage` | `[{ glob, needs? }]`: each directory matching `glob` (that holds `needs`, if given) must lie under some box's Paths |
| `imports` | `{ workspaces, aliases }`: `workspaces` are globs of package directories, resolved by their `package.json` name; `aliases` are `{ prefix, within, to }` |
| `dependencies` | `{ page, rules }`, read when `nav.dependencies` is set. A rule is `{ rule, cycle: glob }` (units that import each other in a loop) or `{ rule, from: glob, to: glob }` (a unit of `from` importing under another unit of `to`; only value imports count). A unit is a directory matching the glob, named by its last segment; the `rule` text is the row's third cell. A **file rule** is `{ rule, files: dir, to: [module, …] }`: any source file under the directory `files` importing a listed module, one row per file and module, so a new file breaks the rule even when a sibling already does. Rows name the file relative to `files` and a repo path by its last segment. A module is a workspace package (`@scope/name`, with its subpaths, and a relative path into its directory), a package subpath (`@scope/name/sub`, with what lies under it) or a tracked repo path (a directory or file; matched on where the import resolves to); a module that is none of these fails the check. The `files` directory is read apart from the boxes' Paths, so it may lie outside them without feeding the unit rules. Type-only imports count. Test files don't (`*.test.*`/`*.spec.*`, `.d.ts`, and directories or files named `__tests__`, `test`, `tests`, `e2e`, `fixtures`, `*test-support*`) |
| `stateMachines` | optional: `{ index, pages }`: the index page the viewer opens, and a git pathspec for every state machine page the index must list |
| `documents` | optional: `[{ title, path }]`: files listed under Docs in the left sidebar; each opens in the full-window reading view. With `serveSource: false`, every path must match `docs` and be a file the server shows |
| `nav` | `{ journeys, machines, dependencies }`: the label of each optional section; leave one out and it is off |
| `serveSource` | default `true`: the dev server shows any tracked file. `false`: only the pages directory and `docs`. Use `false` only when the viewer's server is the sole thing that would show source: a dev server that serves the workspace itself (Vite's `/@fs/`) shows it anyway |
| `docs` | globs of files shown even when `serveSource` is `false` |

## What the viewer serves

Under `/atlas/`: the engine's own files, the config, `tokens.css` (the `tokens` blocks and the `--map-*` roles, read from
disk on each request), and `repo/<path>`: any file git tracks, as text
(images as images), or a directory as the tracked entries under it. It reads the working-tree copy, so
uncommitted edits show; untracked files are refused except new unignored ones under `pagesDir`. Ignored
files (`.env`, `node_modules`), anything with `..` in it, and binary files are refused. `index.html` is sent
with a Content-Security-Policy (scripts only from the server and the pinned CDN), so a script inside a
rendered Markdown file does not run; `serve.mjs` also answers only to `localhost` and `127.0.0.1` on its port. A tunnel that publishes the dev
server publishes what it serves too; on a private repository whose dev server serves nothing else, set
`serveSource: false`.

## What the check catches

It needs the project to be a git repository: it lists files with `git ls-files`.

Grammar (a Mermaid line the format doesn't allow, a box without its section, numbered arrows out of order,
a note linked to nothing); authored `%% at` positions that overlap boxes or leave an arrow unroutable;
every path, link and `#id` resolving; every `coverage` directory under some box;
every service with its page; every journey step's map link and flow reached; flow participants being box ids;
state machine pages indexed and on a box; dependency rows matching the breaks computed from value imports
(a break with no row, a row with no break, a wrong example file), and file-rule rows matching each file's
imports, types included; every `tokens` block present, and the
viewer's stylesheet free of raw colors and of variables that aren't mapped `--map-*` roles; with `arrows.imports`,
each solid arrow between code boxes backed by a value import; with `screens`, the manifest's images, bounds, `map` boxes and
`code` paths, and each `Shot` naming a shot and region the manifest has. It doesn't catch whether a box's words or an arrow is still true.
