# Software & Codebase Guidance

Load this resource only when the subject of a walkthrough, explanation, or
relationship map is software or a codebase.

## Explaining Code Mechanics (Standalone Walkthrough)

- **Stamp the commit:** Show the branch and short commit SHA (e.g.
  `main @ 5f63f868bb`) in the `stamp` frontmatter field so readers know
  exactly what code the explainer describes.
- **Start from what the user sees, then drop to the code:** Put the user-facing
  step sequence (screenshots with callout overlays and short MP4 clips) beside
  or before internal module maps. Link steps to map boxes with
  `link=<map-id>/<box-id>` so a reader can jump from a UI action to the
  component or server handler behind it.
- **Reuse existing Markdown Atlas pages:** Point `:::map id=... page=<relative/atlas.md>`
  straight at the repo's `.context/system-architecture/` page to compile its
  diagram, inspectors, and `- Opens:` drill-down tree automatically.
- **Code references on callouts and inspectors:** Populate `code` on `screens`
  manifest regions (`resources/media.md`) and `- Paths:` lines with backticked
  repo paths in a box's `## id` section, verified against the current tree.
- **State machines from source:** Draw every state, transition, and failure exit
  that exists in the code (not an idealized version). Put short transition names
  on arrows and conditions/guards in a companion table or inspector
  (`resources/diagrams.md`).
- **Mock or fast local backends for video:** Record with `agent-browser` against
  a mock or fast local backend so clips stay crisp and repeatable, then prepare
  them with `scripts/prep-video.mjs` (`resources/media.md`).

## Codebase Checks in the Durable Markdown Atlas

When adopting `assets/atlas/` as `tools/atlas/` in a software repo, these config
keys in `atlas.config.mjs` hold the map to the source tree (full reference in
`assets/atlas/README.md`):

- `arrows: { imports: true }` — requires every solid arrow between code boxes
  (`domain`, `feature`, `module`, `package`) to be backed by a real value import
  from the `from` box's `Paths` to the `to` box's `Paths`. Draw injected ports,
  callbacks, or type-only relations with dotted arrows (`-.->`).
- `coverage` and `services` — fail when a matching source directory or service
  is not covered by any box's `Paths` or `Opens`.
- `dependencies` — checks module and file import rules against the table in
  `dependencies.md`.
- `stateMachines` — ensures every state machine doc matching the configured
  pathspec is indexed and linked from a box.
- `screens` — checks that every `Shot` image, pixel bound, `map` route, and
  `code` path resolves.

To migrate an older project-local copy of the engine, replace it with
`assets/atlas/` unchanged, update scripts, dev-server plugin imports, viewer
URLs, and docs, and put `node tools/atlas/check.mjs <config>` in the
repository's check gate. Note in the repo's `AGENTS.md` that engine fixes land
in `/creative-writing-skills:atlas` first and are copied in unchanged.
