import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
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

const hasText = (value) => typeof value === "string" && value.trim().length > 0;
const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const positiveInt = (value) => Number.isSafeInteger(value) && value > 0;
const slugRe = /^[a-z0-9-]+$/;
const mapRefRe = /^[a-z0-9-]+\/[a-z0-9-]+$/;

// images maps manifest-relative paths to parsed sizes or the error reading that image.
export function validateManifest(manifest, images) {
  if (!isRecord(manifest)) return ["expected an object mapping shot IDs to shots"];
  const errors = [];
  for (const [id, shot] of Object.entries(manifest)) {
    const add = (message) => errors.push(`shot ${JSON.stringify(id)}: ${message}`);
    if (!isRecord(shot)) {
      add("expected a shot object");
      continue;
    }
    const { image, width, height, title, regions } = shot;
    if (!hasText(title)) add("title must be non-empty");
    const validSize = positiveInt(width) && positiveInt(height);
    if (!validSize) add("width and height must be positive integers");
    if (!hasText(image)) {
      add("image must be a non-empty path");
    } else {
      const size = images.get(image);
      if (!size) add(`image not found: ${image}`);
      else if (size instanceof Error) add(`image ${image}: ${size.message}`);
      else if (validSize && (width !== size.width || height !== size.height)) {
        add(`image is ${size.width}x${size.height}, not ${width}x${height}`);
      }
    }
    if (!Array.isArray(regions)) {
      add("regions must be an array");
      continue;
    }
    if (regions.length === 0) {
      add("regions must not be empty");
      continue;
    }

    const ids = new Set();
    for (const [index, region] of regions.entries()) {
      if (!isRecord(region)) {
        add(`region #${index + 1} must be an object`);
        continue;
      }
      const { id: regionId, label, x, y, w, h, arrow, color, map } = region;
      const name = hasText(regionId)
        ? `region ${JSON.stringify(regionId)}`
        : `region #${index + 1}`;
      if (!hasText(regionId) || !slugRe.test(regionId))
        add(`${name} needs a lowercase slug id (a-z, 0-9, -)`);
      else if (ids.has(regionId)) add(`duplicate region id ${JSON.stringify(regionId)}`);
      ids.add(regionId);
      if (!hasText(label)) add(`${name} needs a non-empty label`);
      if (![x, y, w, h].every(Number.isSafeInteger) || w <= 0 || h <= 0) {
        add(`${name} needs integer x, y, w, h and positive w and h`);
      } else if (validSize && (x < 0 || y < 0 || x + w > width || y + h > height)) {
        add(`${name} is outside the ${width}x${height} image`);
      }
      if (
        arrow !== undefined &&
        (!Array.isArray(arrow) || arrow.length !== 2 || !arrow.every(Number.isSafeInteger))
      ) {
        add(`${name} arrow must be [fromX, fromY] in integer pixels`);
      }
      if (color !== undefined && !hasText(color)) add(`${name} color must be a non-empty string`);
      if (map !== undefined && (typeof map !== "string" || !mapRefRe.test(map))) {
        add(`${name} map must be a "<group>/<node>" string`);
      }
    }
  }
  return errors;
}

const escapeXml = (text) =>
  text.replace(
    /[<>&"']/g,
    (char) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        '"': "&quot;",
        "'": "&apos;",
      })[char],
  );

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const teal = "#0f766e";

function nearestEdge([fromX, fromY], { x, y, w, h }) {
  const right = x + w;
  const bottom = y + h;
  const toX = clamp(fromX, x, right);
  const toY = clamp(fromY, y, bottom);
  if (toX !== fromX || toY !== fromY) return [toX, toY];

  const edges = [
    [x, toY],
    [right, toY],
    [toX, y],
    [toX, bottom],
  ];
  return edges.reduce((best, edge) =>
    Math.hypot(edge[0] - toX, edge[1] - toY) < Math.hypot(best[0] - toX, best[1] - toY)
      ? edge
      : best,
  );
}

function legendRows(regions, width) {
  const columns = Math.max(1, Math.floor((width - 20) / 8));
  return regions.flatMap(({ label }, i) => {
    const characters = [...`${i + 1}. ${label.trim().replace(/\s+/g, " ")}`];
    const lines = [];
    while (characters.length) {
      let end = Math.min(columns, characters.length);
      if (end < characters.length && characters[end] !== " ") {
        const space = characters.lastIndexOf(" ", end - 1);
        if (space > 0) end = space;
      }
      lines.push(characters.splice(0, end).join(""));
      if (characters[0] === " ") characters.shift();
    }
    return lines;
  });
}

export function renderAnnotatedSvg(
  { width, height, title, regions },
  imageHref,
  { legend = false } = {},
) {
  const badgeRadius = Math.min(12, width / 2, height / 2);
  const rows = legend ? legendRows(regions, width) : [];
  const legendHeight = rows.length ? 16 + rows.length * 18 : 0;
  const shapes = regions.map((region, i) => {
    const { x, y, w, h, label, arrow, color = teal } = region;
    const paint = escapeXml(color);
    const number = i + 1;
    const [fromX, fromY] = arrow ?? [x, y];
    const cx = clamp(fromX, badgeRadius, width - badgeRadius);
    const cy = clamp(fromY, badgeRadius, height - badgeRadius);
    let leader = "";
    if (arrow) {
      const [toX, toY] = nearestEdge(arrow, region);
      leader = `<marker id="tip-${number}" viewBox="0 0 8 8" markerWidth="4" markerHeight="4" refX="8" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="${paint}"/></marker>
  <line x1="${fromX}" y1="${fromY}" x2="${toX}" y2="${toY}" stroke="${paint}" stroke-width="2" marker-end="url(#tip-${number})"/>`;
    }
    return `<g>
  <title>${escapeXml(label)}</title>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${paint}" fill-opacity="0.12" stroke="${paint}" stroke-width="2"/>
  ${leader}
  <circle cx="${cx}" cy="${cy}" r="${badgeRadius}" fill="#fff"/>
  <circle cx="${cx}" cy="${cy}" r="${badgeRadius * 0.88}" fill="${paint}"/>
  <text x="${cx}" y="${cy}" dy=".35em" text-anchor="middle" font-size="${badgeRadius * Math.min(1, 2 / String(number).length)}" font-weight="700" fill="#fff">${number}</text>
</g>`;
  });
  const bar = rows.length
    ? `<rect y="${height}" width="${width}" height="${legendHeight}" fill="#f1f5f9"/>
<g font-family="monospace" font-size="12" fill="#1e293b">
${rows.map((row, i) => `  <text x="10" y="${height + 20 + 18 * i}">${escapeXml(row)}</text>`).join("\n")}
</g>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height + legendHeight}" viewBox="0 0 ${width} ${height + legendHeight}" role="img" font-family="system-ui, sans-serif">
<title>${escapeXml(title)}</title>
<image href="${escapeXml(imageHref)}" width="${width}" height="${height}"/>
${shapes.join("\n")}
${bar}
</svg>
`;
}

function bakePng(svg, out) {
  const temp = mkdtempSync(join(tmpdir(), "atlas-annotate-"));
  try {
    const source = join(temp, "shot.svg");
    writeFileSync(source, svg);
    withBrowser(`atlas-annotate-${process.pid}`, true, (browser) => {
      browser("open", pathToFileURL(source).href);
      const [width, height] = browser(
        "eval",
        "Array.from(['width', 'height'], attr => document.documentElement.getAttribute(attr))",
      ).result;
      browser("set", "viewport", width, height, "1");
      browser("screenshot", "--screenshot-format", "png", out);
    });
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

const help = `Validate screenshot manifests or draw numbered callouts on a PNG/JPEG.

  node annotate-image.mjs --manifest <screens.json> --check
  node annotate-image.mjs --manifest <screens.json> --shot <id> --out <image.svg|image.png>
      [--link-image] [--legend] [--png]

  --link-image  Use a relative image link instead of embedding the image in SVG.
  --legend      Add a numbered label list below the image.
  --png         Write PNG regardless of extension (requires agent-browser).
`;

function main() {
  const { values: flags } = parseArgs({
    options: {
      manifest: { type: "string" },
      shot: { type: "string" },
      out: { type: "string" },
      check: { type: "boolean" },
      "link-image": { type: "boolean" },
      legend: { type: "boolean" },
      png: { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });
  if (flags.help) return console.log(help.trimEnd());
  if (!flags.manifest || (!flags.check && (!flags.shot || !flags.out))) {
    throw new Error("Supply --manifest and either --check or both --shot and --out. See --help.");
  }

  const root = dirname(resolve(flags.manifest));
  const manifest = JSON.parse(readFileSync(flags.manifest, "utf8"));
  if (!flags.check && (!isRecord(manifest) || !Object.hasOwn(manifest, flags.shot))) {
    throw new Error(`No shot ${JSON.stringify(flags.shot)} in ${flags.manifest}.`);
  }
  const shots = flags.check ? manifest : { [flags.shot]: manifest[flags.shot] };
  const images = new Map();
  let sourceBytes;
  if (isRecord(shots)) {
    for (const { image } of Object.values(shots).filter(isRecord)) {
      if (!hasText(image) || images.has(image)) continue;
      try {
        const bytes = readFileSync(resolve(root, image));
        images.set(image, parseImageSize(bytes));
        if (!flags.check) sourceBytes = bytes;
      } catch (error) {
        images.set(image, error);
      }
    }
  }
  const errors = validateManifest(shots, images);
  if (errors.length)
    throw new Error(`${flags.manifest}:\n${errors.map((error) => `  ${error}`).join("\n")}`);
  if (flags.check) {
    console.log(`Checked ${Object.keys(shots).length} shot(s) in ${flags.manifest}.`);
    return;
  }

  const shot = shots[flags.shot];
  const imagePath = resolve(root, shot.image);
  const out = resolve(flags.out);
  const ext = extname(out).toLowerCase();
  if (flags.png && ext === ".svg") throw new Error("--png cannot write to a .svg output path.");
  const png = flags.png || ext === ".png";
  if (!png && ext !== ".svg") throw new Error("--out must end with .svg or .png.");
  if (out === imagePath || out === resolve(flags.manifest))
    throw new Error("--out must not overwrite an input file.");

  const imageHref =
    flags["link-image"] && !png
      ? relative(dirname(out), imagePath).split(sep).map(encodeURIComponent).join("/")
      : `data:${images.get(shot.image).mime};base64,${sourceBytes.toString("base64")}`;
  const svg = renderAnnotatedSvg(shot, imageHref, flags);
  mkdirSync(dirname(out), { recursive: true });
  if (png) bakePng(svg, out);
  else writeFileSync(out, svg);
  console.log(`Wrote ${flags.out}.`);
}

runCli(import.meta, main);
