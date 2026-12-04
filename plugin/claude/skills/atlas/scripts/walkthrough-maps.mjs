import { readFileSync } from "node:fs";
import { basename, dirname, isAbsolute, resolve } from "node:path";
import { frameShapes } from "../assets/atlas/js/frames.js";
import { layoutLevel } from "../assets/atlas/js/layout.js";
import { linksOf, parsePage, pathsOf } from "../assets/atlas/js/pages.js";
import { levelInput, routeLevel } from "../assets/atlas/js/routes.js";
import { escapeHtml as esc } from "./cli.mjs";

const MAP_ID = /^[\w-]+$/;
const KIND_TONES = new Map(Object.entries({
  service: "blue", group: "blue", module: "blue", package: "blue",
  domain: "accent", feature: "accent", store: "amber", files: "amber",
  external: "violet", context: "violet", note: "amber",
}));
const record = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const toneOf = (kind) => KIND_TONES.get(kind) ?? "neutral";

function readMaps(definitions, root) {
  if (!record(definitions)) throw new Error("Expected maps to be an object.");
  const maps = new Map();
  const idByPage = new Map();
  for (const [id, spec] of Object.entries(definitions)) {
    if (!MAP_ID.test(id) || !record(spec)) throw new Error(`Invalid map definition "${id}".`);
    const { mermaid, page, title, caption, opens } = spec;
    if ((title !== undefined && typeof title !== "string") ||
        (caption !== undefined && typeof caption !== "string") ||
        (opens !== undefined && !record(opens))) {
      throw new Error(`Map "${id}" expects text for title/caption and an object for opens.`);
    }
    const inline = typeof mermaid === "string" && page === undefined;
    const file = typeof page === "string" && /\.md$/i.test(page) && !isAbsolute(page) && mermaid === undefined;
    if (!inline && !file) throw new Error(`Map "${id}" needs either inline mermaid or a relative Markdown page.`);
    const path = file ? resolve(root, page) : null;
    maps.set(id, { ...spec, path });
    if (path && !idByPage.has(path)) idByPage.set(path, id);
  }

  // A Markdown page can open a page already listed in the manifest or one reached only by its link.
  function markdownChild(parent, value) {
    const href = linksOf(value)[0]?.href.split("#")[0];
    if (!href || !/\.md$/i.test(href) || /^(?:[a-z][\w+.-]*:|\/)/i.test(href)) return null;
    const path = resolve(dirname(parent), decodeURIComponent(href));
    if (idByPage.has(path)) return idByPage.get(path);
    const stem = basename(path).slice(0, -3).replace(/[^\w-]+/g, "-") || "map";
    let id = stem;
    for (let n = 2; maps.has(id); n++) id = `${stem}-${n}`;
    idByPage.set(path, id);
    maps.set(id, { path });
    return id;
  }

  for (const [id, spec] of maps) {
    try {
      const source = spec.path ? readFileSync(spec.path, "utf8") : `\`\`\`mermaid\n${spec.mermaid}\n\`\`\`\n${spec.inspectorMarkdown ?? ""}`;
      const page = parsePage(source);
      if (page.problems.length) {
        throw new Error(page.problems.map(({ line, message }) => `line ${spec.path ? line : line - 1}: ${message}`).join("\n  "));
      }
      if (page.mermaid?.type !== "flowchart" || !page.mermaid.nodes.length) {
        throw new Error("Expected a flowchart with at least one box.");
      }
      checkDiagram(page.mermaid);
      const sections = new Map(page.sections.map((section) => [section.id, section]));
      const opens = new Map(Object.entries(spec.opens ?? {}));
      const boxes = new Set(page.mermaid.nodes.map(({ id }) => id));
      for (const [node, target] of opens) {
        if (!boxes.has(node) || !maps.has(target)) {
          throw new Error(`Opens must name a box in this map and a defined target map: ${node} → ${target}.`);
        }
      }
      if (spec.path) {
        for (const [node, section] of sections) {
          if (!boxes.has(node) || opens.has(node)) continue;
          const link = section.items.find(({ key }) => key === "Opens");
          const target = link && markdownChild(spec.path, link.value);
          if (target) opens.set(node, target);
        }
      }
      maps.set(id, { title: spec.title || page.title || id, caption: spec.caption, diagram: page.mermaid, sections, opens });
    } catch (error) {
      throw new Error(`Map "${id}"${spec.path ? ` (${spec.path})` : ""}: ${error.message}`);
    }
  }
  return maps;
}

function checkDiagram({ nodes, frames, edges, noteLinks, positions }) {
  const ids = new Set(nodes.map(({ id }) => id));
  if (ids.size !== nodes.length) throw new Error("Each box needs a unique ID.");
  const framed = new Set();
  for (const frame of frames) {
    for (const id of frame.nodes) {
      if (!ids.has(id) || framed.has(id)) throw new Error(`Invalid frame member "${id}" in "${frame.id}".`);
      framed.add(id);
    }
  }
  for (const { from, to } of [...edges, ...noteLinks]) {
    if (!ids.has(from) || !ids.has(to)) throw new Error(`Arrow ${from} → ${to} must link boxes in the map.`);
  }
  for (const { id, x, y } of positions) {
    if (!ids.has(id) || !Number.isFinite(x) || !Number.isFinite(y)) throw new Error(`Invalid position for "${id}".`);
  }
}

function nodeText({ id, label }) {
  const [name, ...sub] = label.split("<br/>").map((s) => s.replace(/<\/?small>/g, ""));
  return { name: name || id, sub };
}

// With no browser font metrics at build time, allow a little spare width in the map's monospace labels.
function textWidth(text) {
  return [...text].reduce((width, char) => width + (char.codePointAt(0) < 256 ? 8 : 14), 0);
}

function wrap(text, width) {
  const lines = [];
  let line = "";
  for (const word of text.trim().split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return [...lines, line];
}

function inspectorData({ diagram, sections }) {
  return Object.fromEntries(diagram.nodes.map((node) => {
    const { name, sub } = nodeText(node);
    const section = sections.get(node.id);
    const [body, ...paragraphs] = section?.paragraphs ?? [];
    const items = section?.items ?? [];
    return [node.id, {
      pill: [toneOf(node.kind), node.kind],
      title: name,
      body: body ?? sub.join(" "),
      bullets: [...paragraphs, ...items.filter(({ key }) => !["Kind", "Paths", "Opens", "Shot"].includes(key))
        .map(({ key, value }) => key ? `${key}: ${value}` : value)],
      refs: pathsOf(items.find(({ key }) => key === "Paths")?.value ?? ""),
    }];
  }));
}

const rect = ({ x, y, w, h }, style) =>
  `<rect class="${style}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const text = (value, x, y, style, attrs = "") =>
  `<text class="${style}" x="${x}" y="${y}"${attrs}>${esc(value)}</text>`;

function renderSvg(id, { diagram, title, opens }) {
  const { nodes, edges, frames, noteLinks, positions: authored } = diagram;
  const labels = new Map(nodes.map((node) => {
    const { name, sub } = nodeText(node);
    return [node.id, [
      ...wrap(name, 208).map((line) => [line, "node-title"]),
      ...sub.flatMap((part) => wrap(part, 208).map((line) => [line, "node-sub"])),
    ]];
  }));
  const sizes = new Map([...labels].map(([node, lines]) => [node, {
    width: Math.max(112, ...lines.map(([line]) => textWidth(line) + 24)),
    height: Math.max(46, lines.length * 16 + 18),
  }]));
  const edgeLines = new Map(edges.map((edge) => [edge, wrap(edge.label, 168)]));
  const labelSize = (edge) => ({
    width: Math.max(...edgeLines.get(edge).map(textWidth)) + 14,
    height: edgeLines.get(edge).length * 14 + 6,
  });
  const { positions } = layoutLevel({
    nodes, edges, frames, noteLinks, sizes, labelSize,
    authored: new Map(authored.map(({ id, x, y }) => [id, { x, y }])),
  }, { width: 960, height: 460 });
  const rects = new Map([...positions].map(([node, pos]) => {
    const { width: w, height: h } = sizes.get(node);
    return [node, { ...pos, w, h }];
  }));
  const boxes = [...rects];
  for (const [i, [a, r]] of boxes.entries()) {
    for (let j = i + 1; j < boxes.length; j++) {
      const [b, s] = boxes[j];
      if (r.x < s.x + s.w && r.x + r.w > s.x && r.y < s.y + s.h && r.y + r.h > s.y) {
        throw new Error(`Map "${id}": boxes "${a}" and "${b}" overlap. Move their authored positions apart.`);
      }
    }
  }
  const notes = new Set(nodes.filter(({ kind }) => kind === "note").map(({ id }) => id));
  const shapes = frameShapes(frames, rects, textWidth, notes);
  const level = { rects, frames: shapes, edges, noteLinks, labelSize };
  const { arrows, links, bounds } = routeLevel(level);
  for (const [i, arrow] of [...arrows, ...links].entries()) {
    if (arrow.exact) continue;
    const { from, to } = [...edges, ...noteLinks][i];
    throw new Error(`Map "${id}": no clear route and label position for ${from} → ${to}. Space the boxes apart or shorten the label.`);
  }
  const { x0, y0, x1, y1 } = bounds;
  const frameLabels = [...shapes.values()].map(({ label }) => label);
  const paintFrames = levelInput(level).frames.map(({ outlines, title }, i) => {
    const label = frameLabels[i];
    const fit = textWidth(label) > title.w - 10
      ? ` textLength="${title.w - 10}" lengthAdjust="spacingAndGlyphs"` : "";
    return outlines.map((outline) => rect(outline, "frame-rect")).join("") +
      text(label, title.x + 5, title.y + title.h - 3, "frame-label", fit);
  }).join("\n");
  const paintArrows = arrows.map(({ d, label }, i) => {
    const edge = edges[i];
    const accent = edge.step !== null ? " accent" : "";
    const dashed = edge.handedIn ? " dashed" : "";
    const marker = `url(#map-arrow${accent ? "-step" : ""})`;
    const path = `<path class="edge${accent}${dashed}" d="${d}" marker-end="${marker}"${edge.both ? ` marker-start="${marker}"` : ""}/>`;
    if (!label) return path;
    return path + rect(label, `map-edge-pill${accent}`) + edgeLines.get(edge).map((line, index) =>
      text(line, label.x + label.w / 2, label.y + 14 * (index + 1), `edge-label${accent}`, ' text-anchor="middle"')).join("");
  }).join("\n");
  const paintNodes = nodes.map((node) => {
    const box = rects.get(node.id);
    const child = opens.get(node.id);
    const offset = child ? 4 : 0;
    const front = { ...box, w: box.w - offset, h: box.h - offset };
    const { x, y, w, h } = front;
    const lines = labels.get(node.id);
    const { name, sub } = nodeText(node);
    const contents = lines.map(([line, style], i) =>
      text(line, x + w / 2, y + (h - lines.length * 16) / 2 + (i + 1) * 16 - 4, style, ' text-anchor="middle"')).join("");
    return `<g class="node-g kind-${toneOf(node.kind)}" data-inspector="${esc(id)}" data-node="${esc(node.id)}"${child ? ` data-opens="${esc(child)}"` : ""} role="button" tabindex="0" aria-pressed="false" aria-label="${esc([name, ...sub].join(" "))}">
${child ? rect({ x: x + offset, y: y + offset, w, h }, "box map-stack") : ""}${rect(front, "box")}${contents}
</g>`;
  }).join("\n");
  return `<svg class="atlas-svg" viewBox="${x0 - 18} ${y0 - 18} ${x1 - x0 + 36} ${y1 - y0 + 36}" role="group" aria-label="${esc(title)}">
${paintFrames}
${links.map(({ d }) => `<path class="edge dashed" d="${d}"/>`).join("\n")}
${paintArrows}
${paintNodes}
</svg>`;
}

function renderHost(root, maps, layers) {
  if (!maps.has(root)) throw new Error(`Unknown map "${root}" in views.`);
  const levels = new Set([root]);
  for (const id of levels) for (const child of maps.get(id).opens.values()) levels.add(child);
  return `<div class="map-host">
  <div class="map-bar">
    <nav class="map-crumbs" aria-label="Map breadcrumb"><span aria-current="page">${esc(maps.get(root).title)}</span></nav>
    <div class="map-tools" role="group" aria-label="Map zoom">
      <button type="button" class="map-btn" data-map-zoom="-1" aria-label="Zoom out" title="Zoom out" disabled>−</button>
      <button type="button" class="map-btn" data-map-zoom="1" aria-label="Zoom in" title="Zoom in">+</button>
      <button type="button" class="map-btn" data-map-zoom="0">Fit</button>
    </div>
  </div>
  ${[...levels].map((id) => {
    const { title, caption } = maps.get(id);
    return `<section class="map-layer atlas-stage" data-map-layer="${esc(id)}" data-map-title="${esc(title)}"${id === root ? "" : " hidden"}>
      <div class="map-board">
        <div class="map-viewport" role="region" tabindex="0" aria-label="${esc(title)} diagram">
          ${layers.get(id)}
        </div>
        ${caption ? `<p class="map-caption">${esc(caption)}</p>` : ""}
      </div>
      <aside class="inspector map-inspector" aria-label="Box details"></aside>
    </section>`;
  }).join("\n")}
</div>`;
}

export function compileMaps({ maps: definitions = {}, inspectors = {} }, views, root) {
  const maps = readMaps(definitions, root);
  const layers = new Map([...maps].map(([id, map]) => [id, renderSvg(id, map)]));
  const compiled = Object.fromEntries([...maps].map(([id, map]) => [
    id, { ...inspectorData(map), ...inspectors[id] },
  ]));
  return {
    views: views.replace(/<!--\s*MAP:([\w-]+)\s*-->/g, (_, id) => renderHost(id, maps, layers)),
    inspectors: { ...inspectors, ...compiled },
  };
}
