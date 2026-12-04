# Media Creation & Preparation

All media scripts live under `scripts/` beside this skill and use Node.js
built-ins (no npm install required) plus standard local CLIs (`ffmpeg` and
`ffprobe` for video, `agent-browser` for web capture and PNG baking).

Label proposals and illustrations so they can't be mistaken for observed
results, and illustrative dimensions so they can't be mistaken for
measurements. Mark controls in a drawn interface that don't work, keep scale
and alignment identical across images being compared, and check that callouts
don't cover the detail they explain.

## Shared Region Manifest Format

One JSON format drives live SVG overlays in the standalone walkthrough, baked
annotated images for PRs or static docs, and screenshot regions in the Markdown
Atlas:

```json
{
  "shot-id": {
    "image": "images/shot.png",
    "width": 1280,
    "height": 800,
    "title": "Human-readable title",
    "regions": [
      {
        "id": "region-1",
        "label": "Short callout label",
        "x": 120,
        "y": 80,
        "w": 240,
        "h": 48,
        "note": "Optional one-line explanation",
        "arrow": [48, 42],
        "color": "#1d4ed8",
        "map": "overview/entry",
        "code": "optional/source/path"
      }
    ]
  }
}
```

- `image` is resolved relative to the manifest JSON file.
- `width`, `height`, `x`, `y`, `w`, `h`, and `arrow: [fromX, fromY]` are pixel
  coordinates in the image's natural dimensions.
- `id` is a lowercase slug (`a-z`, `0-9`, `-`), unique within a shot; each shot
  must have at least one region.
- `note`, `arrow`, and `color` are optional; Markdown Atlas ignores them, the
  walkthrough shell renders them in its interactive overlay and legend, and
  `annotate-image.mjs` accepts `note` while rendering `label`, `arrow`, and
  `color` on callouts and in `--legend`.
- `map` is a `"<group>/<node>"` string (in Markdown Atlas, `"<page>/<box>"`)
  so the same manifest works unchanged across both modes.

## Annotating Images (`scripts/annotate-image.mjs`)

Use live SVG overlays inside the standalone walkthrough viewer so callouts stay
crisp, interactive, and theme-aware. Use `annotate-image.mjs` when you want to
validate a manifest or produce a portable annotated SVG or baked PNG (for
GitHub PRs, chat, or Markdown docs).

```sh
# Validate every image path, natural dimensions, and region bounds
node <skill-dir>/scripts/annotate-image.mjs --manifest screens.json --check

# Render a standalone annotated SVG (base64-embedded image by default)
node <skill-dir>/scripts/annotate-image.mjs --manifest screens.json --shot shot-id --out annotated.svg --legend

# Bake a PNG (uses agent-browser at exact image dimensions)
node <skill-dir>/scripts/annotate-image.mjs --manifest screens.json --shot shot-id --out annotated.png --legend
```

Pass `--link-image` to reference the source image by relative path instead of
embedding it in the SVG.

## Preparing Video Clips (`scripts/prep-video.mjs`)

Keep clips short and purposeful — one behavior per clip (5–20 seconds). Target
**2 MB or less per clip**; `prep-video.mjs` warns if an output exceeds 2 MB.

```sh
node <skill-dir>/scripts/prep-video.mjs \
  --in raw-recording.mp4 \
  --out videos/step-1.mp4 \
  --start 1.0 --end 9.5 \
  --max-width 1280 --crf 28 --poster-at 0.5
```

What it produces:
- H.264 MP4 (`libx264`, `yuv420p`, `-movflags +faststart`, even dimensions ≤
  `max-width`, muted unless `--keep-audio`) that plays directly over `file://`
  in Safari, Chrome, and Firefox.
- A poster JPEG (`videos/step-1.poster.jpg` by default, override with
  `--poster`) extracted at `--poster-at` seconds so the video never shows a
  blank black box before playback.

## Capturing Web Pages & Element Boxes (`scripts/capture-regions.mjs`)

For any web page (a product UI, form flow, or web reference),
`capture-regions.mjs` snaps a screenshot and measures each named CSS selector's
exact pixel bounding box (handling devicePixelRatio scaling automatically) into
a `screens.json` manifest:

```sh
# Capture from a URL
node <skill-dir>/scripts/capture-regions.mjs \
  --url http://localhost:3000/dashboard \
  --viewport 1280x800 \
  --out screens.json \
  --shot dashboard \
  --image images/dashboard.png \
  --title "Dashboard overview" \
  --region "nav=[data-testid=sidebar]:Navigation sidebar" \
  --region "actions=.toolbar-actions:Primary actions"

# Or capture from an already-authenticated agent-browser session
node <skill-dir>/scripts/capture-regions.mjs \
  --session my-app \
  --out screens.json \
  --shot review-bar \
  --image images/review-bar.png \
  --title "Review bar" \
  --region "apply=[data-testid=apply-btn]:Apply button"
```

`--region` splits on the last colon (`id=selector:Label`). For many regions or
preset callout metadata (`note`, `arrow`, `color`, `map`, `code`), pass
`--regions-file <spec.json>` containing a JSON array of
`{ id, selector, label, ... }`. Pass `--strict` to fail without writing if any
selector misses. Validate afterward with
`node <skill-dir>/scripts/annotate-image.mjs --manifest screens.json --check`.
