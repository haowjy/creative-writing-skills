import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, extname, isAbsolute, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { runCli, withBrowser } from "./cli.mjs";

const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const jpegFrames = new Set([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
]);

export function parseImageSize(bytes) {
  if (bytes.subarray(0, 8).equals(pngSignature)) {
    if (
      bytes.length >= 33 &&
      bytes.readUInt32BE(8) === 13 &&
      bytes.toString("ascii", 12, 16) === "IHDR"
    ) {
      const width = bytes.readUInt32BE(16);
      const height = bytes.readUInt32BE(20);
      if (width && height) return { width, height, mime: "image/png" };
    }
    throw new Error("invalid PNG header");
  }

  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2;
    while (bytes[offset++] === 0xff) {
      while (bytes[offset] === 0xff) offset++;
      const marker = bytes[offset++];
      if (marker === 0xda || marker === 0xd9 || offset + 2 > bytes.length) break;
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      const length = bytes.readUInt16BE(offset);
      if (length < 2 || offset + length > bytes.length) break;
      if (jpegFrames.has(marker)) {
        if (length < 8) break;
        const height = bytes.readUInt16BE(offset + 3);
        const width = bytes.readUInt16BE(offset + 5);
        if (width && height) return { width, height, mime: "image/jpeg" };
        break;
      }
      offset += length;
    }
    throw new Error("invalid JPEG header or missing frame dimensions");
  }
  throw new Error("expected a PNG or JPEG image");
}

export function parseRegionFlag(flag) {
  const equals = flag.indexOf("=");
  const colon = flag.lastIndexOf(":");
  const id = flag.slice(0, equals).trim();
  const selector = flag.slice(equals + 1, colon).trim();
  const label = flag.slice(colon + 1).trim();
  if (equals < 1 || colon <= equals || !id || !selector || !label) {
    throw new Error(`Invalid --region ${JSON.stringify(flag)}; expected id=css-selector:Label.`);
  }
  return { id, selector, label };
}

export function scaleRegionsToImage(measured, viewport, image) {
  const scaleX = image.width / viewport.width;
  const scaleY = image.height / viewport.height;
  const regions = [];
  const warnings = [];
  const pixel = (value, scale, max) => Math.min(max, Math.max(0, Math.round(value * scale)));
  for (const { selector, rect, error, ...region } of measured) {
    const warn = (reason) =>
      warnings.push(`region ${JSON.stringify(region.id)} (${selector}): ${reason}`);
    if (error) {
      warn(error);
      continue;
    }
    if (!rect) {
      warn("no element matched");
      continue;
    }
    if (rect.width <= 0 || rect.height <= 0) {
      warn("element has zero width or height");
      continue;
    }
    const x = pixel(rect.x, scaleX, image.width);
    const y = pixel(rect.y, scaleY, image.height);
    const w = pixel(rect.x + rect.width, scaleX, image.width) - x;
    const h = pixel(rect.y + rect.height, scaleY, image.height) - y;
    if (w <= 0 || h <= 0) {
      warn("element covers no screenshot pixels");
      continue;
    }
    regions.push({ ...region, x, y, w, h });
  }
  return { regions, warnings };
}

export function mergeManifest(manifest, id, shot) {
  if (manifest === null || typeof manifest !== "object" || Array.isArray(manifest)) {
    throw new Error("The existing manifest must be an object mapping shot IDs to shots.");
  }
  return { ...manifest, [id]: shot };
}

function readManifest(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw error;
  }
}

function readSpecs(flags) {
  const file = flags["regions-file"];
  const specs = file ? JSON.parse(readFileSync(file, "utf8")) : [];
  if (!Array.isArray(specs))
    throw new Error("--regions-file must contain a JSON array of region specs.");
  const combined = [...specs, ...(flags.region ?? []).map(parseRegionFlag)];
  const ids = new Set();
  for (const [i, spec] of combined.entries()) {
    if (
      ![spec?.id, spec?.selector, spec?.label].every(
        (field) => typeof field === "string" && field.trim(),
      )
    ) {
      throw new Error(`Region spec #${i + 1} needs non-empty id, selector and label strings.`);
    }
    if (ids.has(spec.id)) throw new Error(`Duplicate region id ${JSON.stringify(spec.id)}.`);
    ids.add(spec.id);
  }
  return combined;
}

function measure(browser, specs) {
  return browser(
    "eval",
    `(() => ({
    viewport: { width: window.innerWidth, height: window.innerHeight, dpr: window.devicePixelRatio },
    measurements: ${JSON.stringify(specs.map(({ selector }) => selector))}.map(selector => {
      try {
        return { rect: document.querySelector(selector)?.getBoundingClientRect().toJSON() ?? null };
      } catch (error) {
        return { error: 'invalid selector: ' + error.message };
      }
    }),
  }))()`,
  ).result;
}

const help = `Capture a viewport screenshot and measure regions into a screens manifest.

  node capture-regions.mjs --out <screens.json> --shot <id> --image <relative/path.png>
      --title <title> [--url <url>] [--session <name>] [--viewport 1280x800]
      [--region "id=css-selector:Label"]... [--regions-file <spec.json>] [--strict]

  Use --url to open a page, or --session alone to capture an already-open page.
  --image is relative to the manifest. --viewport applies when opening a URL.
  --region uses the last colon to separate the selector from the label.
  --regions-file accepts an array of { "id", "selector", "label" } objects with
  optional callout fields (note, arrow, color, map, code). Use it for labels with colons.
  --strict fails rather than skipping missing, empty, or out-of-view regions.
  Requires agent-browser on PATH.
`;

function main() {
  const { values: flags } = parseArgs({
    options: {
      out: { type: "string" },
      shot: { type: "string" },
      image: { type: "string" },
      title: { type: "string" },
      url: { type: "string" },
      session: { type: "string" },
      viewport: { type: "string", default: "1280x800" },
      region: { type: "string", multiple: true },
      "regions-file": { type: "string" },
      strict: { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });
  if (flags.help) return console.log(help.trimEnd());
  if (
    !flags.out ||
    !flags.shot?.trim() ||
    !flags.image ||
    !flags.title?.trim() ||
    (!flags.url && !flags.session)
  ) {
    throw new Error(
      "Supply --out, --shot, --image, --title and either --url or --session. See --help.",
    );
  }
  if (isAbsolute(flags.image) || extname(flags.image).toLowerCase() !== ".png") {
    throw new Error("--image must be a relative path ending in .png.");
  }
  const viewportSize = /^([1-9]\d*)x([1-9]\d*)$/.exec(flags.viewport);
  if (!viewportSize) throw new Error("--viewport must be WIDTHxHEIGHT in positive CSS pixels.");

  const out = resolve(flags.out);
  const image = resolve(dirname(out), flags.image);
  if (image === out) throw new Error("--image and --out must be different files.");
  const manifest = readManifest(out);
  const specs = readSpecs(flags);

  withBrowser(flags.session || `atlas-capture-${process.pid}`, !flags.session, (browser) => {
    if (flags.url) {
      browser("set", "viewport", viewportSize[1], viewportSize[2]);
      browser("open", flags.url);
      browser("wait", "--load", "networkidle");
    }
    const { viewport, measurements } = measure(browser, specs);
    const measured = specs.map((spec, i) => ({ ...spec, ...measurements[i] }));
    mkdirSync(dirname(image), { recursive: true });
    const temp = mkdtempSync(join(dirname(image), ".atlas-capture-"));
    try {
      const screenshot = join(temp, "capture.png");
      browser("screenshot", "--screenshot-format", "png", screenshot);
      const { width, height } = parseImageSize(readFileSync(screenshot));
      const { regions, warnings } = scaleRegionsToImage(measured, viewport, { width, height });
      for (const warning of warnings) console.error(`Warning: ${warning}`);
      if (flags.strict && warnings.length)
        throw new Error("Capture failed: --strict requires every region to be visible.");
      const shot = { image: flags.image, width, height, title: flags.title, regions };
      const updated = mergeManifest(manifest, flags.shot, shot);
      renameSync(screenshot, image);
      writeFileSync(out, `${JSON.stringify(updated, null, 2)}\n`);
      console.log(
        `Captured ${width}x${height} to ${flags.image} (${regions.length} region(s)); updated ${flags.out}.`,
      );
    } finally {
      rmSync(temp, { recursive: true, force: true });
    }
  });
}

runCli(import.meta, main);
