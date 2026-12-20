# Media Creation & Preparation

Label proposals and illustrations so they can't be mistaken for observed results, and illustrative dimensions so they can't be mistaken for measurements. Mark controls in a drawn interface that don't work, keep scale and alignment identical across images being compared, and check that callouts don't cover the detail they explain.

## Capturing Web Pages & Element Regions (`scripts/capture-regions.mjs`)

For any web UI, `capture-regions.mjs` snaps a PNG screenshot and measures each named CSS selector's exact pixel bounding box (handling `devicePixelRatio` automatically) into a `screens.json` manifest consumed by `::: shot` and Markdown Atlas:

```sh
# Capture from a URL
node <skill-dir>/scripts/capture-regions.mjs \
  --url http://localhost:3000/dashboard \
  --viewport 1280x800 \
  --out media/screens.json \
  --shot dashboard \
  --image dashboard.png \
  --title "Dashboard overview" \
  --region "nav=[data-testid=sidebar]:Navigation sidebar" \
  --region "actions=.toolbar-actions:Primary actions"

# Or capture from an already-authenticated agent-browser session
node <skill-dir>/scripts/capture-regions.mjs \
  --session my-app \
  --out media/screens.json \
  --shot review-bar \
  --image review-bar.png \
  --title "Review bar" \
  --region "apply=[data-testid=apply-btn]:Apply button"
```

- `--image` is resolved relative to `--out` (`screens.json`).
- `--region` splits on the last colon (`id=selector:Label`). For many regions or extra metadata (`note`, `color`, `code`), pass `--regions-file <spec.json>` containing a JSON array of `{ id, selector, label, ... }`.
- Pass `--strict` to fail without writing if any selector misses.
- Use in an Atlas page with:

```markdown
::: shot "Dashboard Overview"
manifest: media/screens.json
shot: dashboard
:::
```

Validate both the manifest and its image paths with `node <skill-dir>/scripts/atlas-check.mjs page.html`.

## Preparing Video Clips (`ffmpeg`)

Keep each clip focused on one behavior (5–20 seconds) and target **2 MB or less**. Convert raw recordings to a web-safe muted H.264 MP4 (`yuv420p`, even dimensions ≤ 1280 px, `+faststart` for instant playback):

```sh
ffmpeg -y -ss 1.0 -to 9.5 -i raw-recording.webm \
  -vf "scale='trunc(min(iw,1280)/2)*2':-2,fps=24" \
  -c:v libx264 -pix_fmt yuv420p -crf 28 -movflags +faststart -an \
  media/step-1.mp4
```

Drop `-ss` / `-to` if no trimming is needed, or replace `-an` with `-c:a aac -b:a 96k` when audio matters. Reference the clip on a graph node with `video="media/step-1.mp4"` or embed `<video src="media/step-1.mp4" controls muted playsinline></video>` in Markdown prose.

## Terminal Recordings (`vhs` & `asciinema`)

- **Scripted CLI demos (`vhs`):** Write a short `.tape` file (`Output media/cli-demo.mp4`, `Set Width 1000`, `Set Height 540`, `Type "cmd"`, `Enter`, `Sleep 2s`) and run `vhs demo.tape` for crisp, repeatable MP4 or GIF clips without manual timing.
- **Interactive terminal sessions (`asciinema`):** Record live sessions with `asciinema rec demo.cast` and convert to MP4/GIF with `agg demo.cast media/demo.gif` (or `ffmpeg` to MP4 for smaller files).
