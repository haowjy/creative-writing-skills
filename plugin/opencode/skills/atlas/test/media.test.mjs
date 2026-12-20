import assert from "node:assert/strict";
import test from "node:test";
import {
  mergeManifest,
  parseImageSize,
  parseRegionFlag,
  scaleRegionsToImage,
} from "../scripts/capture-regions.mjs";

const png = Buffer.from(
  "89504e470d0a1a0a0000000d4948445200000140000000c8080200000000000000",
  "hex",
);
const jpeg = Buffer.from("ffd8ffe000064a464946ffc2000b0800c8014001011100ffd9", "hex");
const region = { id: "save", label: "Save", x: 30, y: 28, w: 60, h: 24 };
const shot = { image: "screen.png", width: 320, height: 200, title: "A screen", regions: [region] };

test("PNG IHDR and progressive JPEG frame headers report natural dimensions", () => {
  assert.deepEqual(parseImageSize(png), { width: 320, height: 200, mime: "image/png" });
  assert.deepEqual(parseImageSize(jpeg), { width: 320, height: 200, mime: "image/jpeg" });
  assert.throws(() => parseImageSize(png.subarray(0, 20)), /invalid PNG header/);
  assert.throws(() => parseImageSize(jpeg.subarray(0, 16)), /invalid JPEG header/);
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
