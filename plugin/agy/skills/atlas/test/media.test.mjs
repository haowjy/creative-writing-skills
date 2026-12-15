import assert from "node:assert/strict";
import test from "node:test";
import {
  parseImageSize,
  renderAnnotatedSvg,
  validateManifest,
} from "../scripts/annotate-image.mjs";
import {
  mergeManifest,
  parseRegionFlag,
  scaleRegionsToImage,
} from "../scripts/capture-regions.mjs";
import { buildFfmpegArgs } from "../scripts/prep-video.mjs";

const png = Buffer.from(
  "89504e470d0a1a0a0000000d4948445200000140000000c8080200000000000000",
  "hex",
);
const jpeg = Buffer.from("ffd8ffe000064a464946ffc2000b0800c8014001011100ffd9", "hex");
const region = { id: "save", label: "Save", x: 30, y: 28, w: 60, h: 24 };
const shot = { image: "screen.png", width: 320, height: 200, title: "A screen", regions: [region] };
const images = new Map([[shot.image, parseImageSize(png)]]);

test("PNG IHDR and progressive JPEG frame headers report natural dimensions", () => {
  assert.deepEqual(parseImageSize(png), { width: 320, height: 200, mime: "image/png" });
  assert.deepEqual(parseImageSize(jpeg), { width: 320, height: 200, mime: "image/jpeg" });
  assert.throws(() => parseImageSize(png.subarray(0, 20)), /invalid PNG header/);
  assert.throws(() => parseImageSize(jpeg.subarray(0, 16)), /invalid JPEG header/);
});

test("manifest validation accepts a valid shot and reports image and region errors by shot", () => {
  assert.deepEqual(
    validateManifest({ overview: { ...shot, regions: [{ ...region, map: "ov/entry" }] } }, images),
    [],
  );
  const errors = validateManifest(
    {
      absent: { ...shot, image: "absent.png" },
      mismatch: { ...shot, width: 640 },
      empty: { ...shot, regions: [] },
      outside: { ...shot, regions: [{ ...region, x: 290 }] },
      duplicate: { ...shot, regions: [region, { ...region, x: 120 }] },
      badSlug: { ...shot, regions: [{ ...region, id: "Bad ID", map: { view: "ov" } }] },
      malformed: { ...shot, regions: [{ ...region, label: " ", w: 1.5, arrow: [0] }] },
    },
    images,
  );
  assert.deepEqual(errors, [
    'shot "absent": image not found: absent.png',
    'shot "mismatch": image is 320x200, not 640x200',
    'shot "empty": regions must not be empty',
    'shot "outside": region "save" is outside the 320x200 image',
    'shot "duplicate": duplicate region id "save"',
    'shot "badSlug": region "Bad ID" needs a lowercase slug id (a-z, 0-9, -)',
    'shot "badSlug": region "Bad ID" map must be a "<group>/<node>" string',
    'shot "malformed": region "save" needs a non-empty label',
    'shot "malformed": region "save" needs integer x, y, w, h and positive w and h',
    'shot "malformed": region "save" arrow must be [fromX, fromY] in integer pixels',
  ]);
});

test("SVG escapes text and hrefs, points to the nearest box edge, and adds a legend on request", () => {
  const label = '<Save> & "close"';
  const annotated = {
    ...shot,
    title: label,
    regions: [{ ...region, label, arrow: [0, 40], color: "#144454" }],
  };
  const svg = renderAnnotatedSvg(annotated, '../shots/<A&B>".png', { legend: true });
  assert.match(svg, /viewBox="0 0 320 234"/);
  assert.match(svg, /href="\.\.\/shots\/&lt;A&amp;B&gt;&quot;\.png"/);
  assert.match(svg, /<title>&lt;Save&gt; &amp; &quot;close&quot;<\/title>/);
  assert.match(svg, /<rect x="30" y="28" width="60" height="24".*stroke="#144454"/);
  assert.match(svg, /<line x1="0" y1="40" x2="30" y2="40".*marker-end="url\(#tip-1\)"/);
  assert.match(svg, /<circle cx="12" cy="40" r="12"/);
  assert.match(svg, /<circle cx="12" cy="40" r="10\.56" fill="#144454"\/>/);
  assert.match(svg, />1\. &lt;Save&gt; &amp; &quot;close&quot;<\/text>/);

  const plain = renderAnnotatedSvg(shot, "data:image/png;base64,abcd");
  assert.match(plain, /viewBox="0 0 320 200"/);
  assert.match(plain, /href="data:image\/png;base64,abcd"/);
  assert.doesNotMatch(plain, /marker-end|>1\. Save<\/text>/);
});

test("region flags preserve CSS colons and attribute equals signs", () => {
  assert.deepEqual(parseRegionFlag(' save = button[data-action="save"]:first-child : Save '), {
    id: "save",
    selector: 'button[data-action="save"]:first-child',
    label: "Save",
  });
  assert.throws(() => parseRegionFlag("save=.button"), /expected id=css-selector:Label/);
  assert.throws(() => parseRegionFlag("save=:Label"), /expected id=css-selector:Label/);
});

test("capture rounds scaled endpoints, clips to the image and names skipped selectors", () => {
  const measured = [
    {
      id: "save",
      label: "Save",
      selector: "#save",
      note: "Keep",
      rect: { x: 4.75, y: -2, width: 15, height: 5 },
    },
    { id: "missing", label: "Missing", selector: ".missing", rect: null },
    {
      id: "hidden",
      label: "Hidden",
      selector: "[hidden]",
      rect: { x: 0, y: 0, width: 0, height: 0 },
    },
    { id: "below", label: "Below", selector: "#below", rect: { x: 0, y: 60, width: 5, height: 5 } },
  ];
  const viewport = { width: 100, height: 60, dpr: 2 };
  assert.deepEqual(scaleRegionsToImage(measured, viewport, { width: 200, height: 120 }), {
    regions: [{ id: "save", label: "Save", note: "Keep", x: 10, y: 0, w: 30, h: 6 }],
    warnings: [
      'region "missing" (.missing): no element matched',
      'region "hidden" ([hidden]): element has zero width or height',
      'region "below" (#below): element covers no screenshot pixels',
    ],
  });
  assert.deepEqual(
    scaleRegionsToImage(measured.slice(0, 1), viewport, { width: 100, height: 60 }).regions,
    [{ id: "save", label: "Save", note: "Keep", x: 5, y: 0, w: 15, h: 3 }],
  );
});

test("manifest merge replaces only the named shot and does not mutate the original", () => {
  const manifest = { overview: shot, detail: shot };
  const newShot = { ...shot, title: "New detail" };
  assert.deepEqual(mergeManifest(manifest, "detail", newShot), { overview: shot, detail: newShot });
  assert.deepEqual(manifest, { overview: shot, detail: shot });
  assert.deepEqual(mergeManifest(manifest, "extra", newShot), { ...manifest, extra: newShot });
});

test("ffmpeg args trim to the end time and encode a browser-ready clip", () => {
  const value = (args, flag) => args[args.indexOf(flag) + 1];
  const defaults = buildFfmpegArgs({ input: "raw.webm", output: "clip.mp4" });
  assert.equal(value(defaults, "-i"), "raw.webm");
  assert.equal(value(defaults, "-vf"), "scale='trunc(min(iw,1280)/2)*2':-2,fps=24");
  assert.equal(value(defaults, "-c:v"), "libx264");
  assert.equal(value(defaults, "-pix_fmt"), "yuv420p");
  assert.equal(value(defaults, "-movflags"), "+faststart");
  assert.equal(value(defaults, "-crf"), "28");
  assert.equal(defaults.at(-1), "clip.mp4");
  assert.ok(defaults.includes("-an"));
  assert.ok(!defaults.includes("-ss") && !defaults.includes("-t"));

  const trimmed = buildFfmpegArgs({
    input: "raw.webm",
    output: "clip.mp4",
    start: 2,
    end: 3.5,
    maxWidth: 801,
    crf: 20,
    fps: 30,
    keepAudio: true,
  });
  assert.equal(value(trimmed, "-ss"), "2");
  assert.equal(value(trimmed, "-t"), "1.5");
  assert.equal(value(trimmed, "-vf"), "scale='trunc(min(iw,801)/2)*2':-2,fps=30");
  assert.equal(value(trimmed, "-crf"), "20");
  assert.equal(value(trimmed, "-c:a"), "aac");
  assert.ok(!trimmed.includes("-an") && trimmed.includes("0:a:0?"));
});
