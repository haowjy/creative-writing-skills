/*
 * Where a level's boxes go, from their measured (or estimated) sizes. ELK layered arranges the
 * graph in the page's flowchart direction, keeping frames as compound containers and prioritizing
 * numbered-path straightness. Authored `%% at` positions still win; unplaced boxes are placed by
 * ELK and kept clear of authored ones. No DOM: map.js measures, or callers fall back to estimates.
 */

import { frameOutline, GROUP_BOTTOM, GROUP_SIDE, GROUP_TOP } from "./frames.js";

/** Card text is 15px and 12px (page.css): at this zoom it remains readable on screen. */
export const READABLE_ZOOM = 0.78;

const FIT_PAD = 10;
const AUTHORED_GAP = 40;
const SEARCH_STEP = 32;
const FALLBACK_ROW_GAP = 92;

const ELK_DIRECTION = {
  LR: "RIGHT",
  RL: "LEFT",
  TD: "DOWN",
  TB: "DOWN",
  BT: "UP",
};

let elkPromise = null;

async function getElk() {
  if (!elkPromise) {
    elkPromise = (async () => {
      // Browser sets globalThis.ELK via <script>; Bun exports mod.default; Node sets globalThis.ELK via UMD side effect.
      const ELK =
        globalThis.ELK ??
        (await import("../vendor/elk-0.10.0.bundled.js")).default ??
        globalThis.ELK;
      // Bun defines globalThis.self without document, making elk-worker skip module.exports.
      if (typeof document === "undefined" && typeof globalThis.self !== "undefined") {
        const prev = globalThis.self;
        globalThis.self = undefined;
        try {
          return new ELK();
        } finally {
          globalThis.self = prev;
        }
      }
      return new ELK();
    })();
  }
  return elkPromise;
}

const stripHtml = (text) =>
  String(text ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const wrapLines = (text, charW, maxW) => {
  if (!text) return 0;
  let lines = 1;
  let lineW = 0;
  for (const word of text.split(/\s+/)) {
    const w = word.length * charW;
    if (lineW > 0 && lineW + charW + w > maxW) {
      lines++;
      lineW = w;
    } else {
      lineW = lineW > 0 ? lineW + charW + w : w;
    }
  }
  return lines;
};

/**
 * Estimates a box's rendered size from its label text when no DOM measurement is available.
 * Calibrated to `.card` (min 120px, max 186px, 27px x-pad+border, 20px title line box, 15px sub
 * line) and `.note-card` (max 220px, 22px x-pad+border, 16.2px line) in page.css.
 */
export function estimateNodeSize(node) {
  const [rawName, ...rawRole] = String(node.label ?? "")
    .replace(/<\/?small>/g, "")
    .split(/<br\s*\/?>/i);
  const name = stripHtml(rawName);
  const role = stripHtml(rawRole.join(" "));
  if (node.kind === "note") {
    const innerMax = 198;
    const w = Math.min(innerMax, name.length * 6.2);
    const lines = Math.max(1, wrapLines(name, 6.2, innerMax));
    return { width: Math.ceil(w + 22), height: Math.max(48, Math.ceil(16 + 16.2 * lines)) };
  }
  const padX = 27;
  const innerMax = 186 - padX;
  const contentWidth = Math.min(innerMax, Math.max(name.length * 7.3, role.length * 6.2));
  const width = Math.ceil(Math.max(120, Math.min(186, contentWidth + padX)));
  const innerWidth = Math.max(1, width - padX);
  const nameLines = Math.max(1, wrapLines(name, 7.3, innerWidth));
  const roleLines = role ? wrapLines(role, 6.2, innerWidth) : 0;
  return {
    width,
    height: Math.ceil(20 + nameLines * 20 + (roleLines ? 3 + roleLines * 15 : 0)),
  };
}

/** Estimates an arrow label's rendered size when no DOM measurement is available. */
export function estimateLabelSize(edge) {
  const text = stripHtml(edge.label);
  if (!text) return { width: 0, height: 0 };
  const w = text.length * 6.6;
  return {
    width: Math.ceil(Math.min(124, w) + 14),
    height: Math.ceil(Math.max(1, Math.ceil(w / 124)) * 16 + 8),
  };
}

const frameRect = (frame, positions, sizes) => {
  const members = frame.nodes
    .map((id) => ({ position: positions.get(id), size: sizes.get(id) }))
    .filter((member) => member.position && member.size)
    .map(({ position, size }) => ({ x: position.x, y: position.y, w: size.width, h: size.height }));
  if (!members.length) return null;
  return { ...frameOutline(members), label: frame.label, nodes: frame.nodes };
};

const overlaps = (a, b, gap = 0) =>
  a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

function boundsOf(positions, sizes, frames) {
  let bounds = null;
  const grow = (x, y, w, h) => {
    bounds = bounds
      ? {
          x0: Math.min(bounds.x0, x),
          y0: Math.min(bounds.y0, y),
          x1: Math.max(bounds.x1, x + w),
          y1: Math.max(bounds.y1, y + h),
        }
      : { x0: x, y0: y, x1: x + w, y1: y + h };
  };
  for (const [id, position] of positions) {
    const size = sizes.get(id);
    if (size) grow(position.x, position.y, size.width, size.height);
  }
  for (const frame of frames.values()) {
    const rect = frameRect(frame, positions, sizes);
    if (rect) grow(rect.x, rect.y, rect.w, rect.h);
  }
  return bounds ?? { x0: 0, y0: 0, x1: 1, y1: 1 };
}

/** The zoom that fits bounds in area, leaving a margin. */
export function fitZoom(bounds, area) {
  return Math.min(
    (area.width - 2 * FIT_PAD) / Math.max(1, bounds.x1 - bounds.x0),
    (area.height - 2 * FIT_PAD) / Math.max(1, bounds.y1 - bounds.y0),
  );
}

/**
 * Where the page's own positions say, and ELK's place for every box without one, moved to the
 * nearest spot that keeps AUTHORED_GAP round every placed box and leaves every frame outline, as
 * it would be with that box, clear of boxes that are not its members.
 */
function withAuthored(autoPositions, level, sizes, authored) {
  const frameDefs = level.frames ?? [];
  const notes = new Set(level.nodes.filter((n) => n.kind === "note").map((n) => n.id));
  const positions = new Map();
  for (const node of level.nodes) {
    const at = authored.get(node.id);
    if (at) positions.set(node.id, { x: at.x, y: at.y });
  }
  const rectOf = (id, p) => ({ x: p.x, y: p.y, w: sizes.get(id).width, h: sizes.get(id).height });
  const valid = (id, rect) => {
    const others = [...positions]
      .filter(([other]) => other !== id)
      .map(([other, p]) => [other, rectOf(other, p)]);
    if (others.some(([, r]) => overlaps(rect, r, AUTHORED_GAP))) return false;
    const all = new Map([...others, [id, rect]]);
    return frameDefs.every((frame) => {
      const members = frame.nodes.filter((m) => all.has(m)).map((m) => all.get(m));
      if (!members.length) return true;
      const outline = frameOutline(members);
      return [...all].every(
        ([other, r]) =>
          frame.nodes.includes(other) || notes.has(other) || !overlaps(outline, r, 16),
      );
    });
  };
  const neighbors = (id) => {
    const linked = [...level.edges, ...(level.noteLinks ?? [])].flatMap((e) =>
      e.from === id ? [e.to] : e.to === id ? [e.from] : [],
    );
    const mates = frameDefs.filter((f) => f.nodes.includes(id)).flatMap((f) => f.nodes);
    return [...linked, ...mates].filter((other) => positions.has(other));
  };
  for (const node of level.nodes) {
    if (positions.has(node.id) || !sizes.get(node.id)) continue;
    const { width: w, height: h } = sizes.get(node.id);
    const wanted = autoPositions.get(node.id) ?? { x: 0, y: 0 };
    let spot = valid(node.id, { ...wanted, w, h }) ? wanted : null;
    const anchors = neighbors(node.id).map((other) => rectOf(other, positions.get(other)));
    if (!anchors.length && positions.size)
      anchors.push(...[...positions].map(([other, p]) => rectOf(other, p)));
    for (const anchor of anchors) {
      if (spot) break;
      const cx = anchor.x + anchor.w / 2 - w / 2;
      const cy = anchor.y + anchor.h / 2 - h / 2;
      for (let k = 1; k <= 24 && !spot; k++) {
        const ring = [];
        for (let i = -k; i <= k; i++)
          for (let j = -k; j <= k; j++)
            if (Math.max(Math.abs(i), Math.abs(j)) === k)
              ring.push({ x: cx + i * SEARCH_STEP, y: cy + j * SEARCH_STEP });
        ring.sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy));
        spot = ring.find((c) => valid(node.id, { ...c, w, h })) ?? null;
      }
    }
    spot ??= {
      x: 0,
      y:
        Math.max(
          0,
          ...[...positions].map(([other, p]) => rectOf(other, p).y + rectOf(other, p).h),
        ) + FALLBACK_ROW_GAP,
    };
    positions.set(node.id, { x: Math.round(spot.x), y: Math.round(spot.y) });
  }
  return positions;
}

async function elkLayout(level, sizes, labelSize) {
  const frameDefs = level.frames ?? [];
  const nodeIds = new Set(level.nodes.map((n) => n.id));
  const containers = new Map([[null, []]]);
  for (const frame of frameDefs) containers.set(frame.id, []);
  for (const node of level.nodes) {
    const size = sizes.get(node.id);
    const bucket = containers.has(node.frame) ? containers.get(node.frame) : containers.get(null);
    bucket.push({ id: node.id, width: size.width, height: size.height });
  }
  const framePadding = `[top=${GROUP_TOP},left=${GROUP_SIDE},bottom=${GROUP_BOTTOM},right=${GROUP_SIDE}]`;
  const children = [
    ...containers.get(null),
    ...frameDefs
      .filter((frame) => containers.get(frame.id).length > 0)
      .map((frame) => ({
        id: `frame:${frame.id}`,
        layoutOptions: { "elk.padding": framePadding },
        children: containers.get(frame.id),
      })),
  ];
  const edges = [
    ...level.edges
      .filter((edge) => nodeIds.has(edge.from) && nodeIds.has(edge.to))
      .map((edge, i) => {
        const lbl = edge.label ? labelSize(edge) : null;
        return {
          id: `e${i}`,
          sources: [edge.from],
          targets: [edge.to],
          labels: lbl?.width
            ? [{ text: stripHtml(edge.label), width: lbl.width, height: lbl.height }]
            : [],
          layoutOptions:
            edge.step !== null
              ? {
                  "elk.layered.priority.straightness": "10",
                  "elk.layered.priority.direction": "10",
                }
              : {},
        };
      }),
    ...(level.noteLinks ?? [])
      .filter((link) => nodeIds.has(link.from) && nodeIds.has(link.to))
      .map((link, i) => ({
        id: `n${i}`,
        sources: [link.from],
        targets: [link.to],
      })),
  ];
  const elk = await getElk();
  const direction = ELK_DIRECTION[level.direction] ?? "DOWN";
  const run = (wrap) =>
    elk.layout({
      id: "root",
      layoutOptions: {
        "elk.algorithm": "layered",
        "elk.direction": direction,
        // Laying frames out with their contents turns off ELK's packing of unconnected boxes.
        ...(frameDefs.length && { "elk.hierarchyHandling": "INCLUDE_CHILDREN" }),
        "elk.edgeRouting": "ORTHOGONAL",
        "elk.spacing.nodeNode": "40",
        "elk.layered.spacing.nodeNodeBetweenLayers": "70",
        "elk.spacing.edgeLabel": "6",
        "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX",
        "elk.layered.crossingMinimization.strategy": "LAYER_SWEEP",
        ...(wrap && { "elk.layered.wrapping.strategy": "MULTI_EDGE", "elk.aspectRatio": "1.6" }),
      },
      children: structuredClone(children),
      edges: structuredClone(edges),
    });
  let graph = await run(false);
  // A long, thin page is a strip the reader would pan along: wrap it onto more rows. The bounds are
  // fixed, not the drawing area's, so a resize never moves anything.
  const across = direction === "RIGHT" || direction === "LEFT";
  const length = across ? graph.width : graph.height;
  const breadth = across ? graph.height : graph.width;
  if (length > STRIP.length && length > STRIP.ratio * breadth) graph = await run(true);
  const positions = new Map();
  const walk = (node, ox, oy) => {
    for (const child of node.children ?? []) {
      const x = ox + (child.x ?? 0);
      const y = oy + (child.y ?? 0);
      if (child.id.startsWith("frame:")) walk(child, x, y);
      else positions.set(child.id, { x: Math.round(x), y: Math.round(y) });
    }
  };
  walk(graph, 0, 0);
  return positions;
}

/** An automatic layout longer than `length` along its flow and `ratio` times its breadth wraps. */
const STRIP = { length: 1600, ratio: 4 };

/**
 * Lays out a level with ELK layered in the page's flowchart direction, keeping frames as compound
 * containers. `level.authored` (id → { x, y }) holds the positions the page itself carries; a box
 * with one stays there, and ELK places the rest around those.
 */
export async function layoutLevel(level) {
  const authored = level.authored ?? new Map();
  const frameDefs = level.frames ?? [];
  const frames = new Map(frameDefs.map((frame) => [frame.id, frame]));
  const sizes = new Map(
    level.nodes.map((node) => [node.id, level.sizes?.get(node.id) ?? estimateNodeSize(node)]),
  );
  const labelSize = level.labelSize ?? estimateLabelSize;

  let positions;
  if (!level.nodes.length) {
    positions = new Map();
  } else if (level.nodes.every((node) => authored.has(node.id))) {
    positions = new Map(
      level.nodes.map((node) => {
        const at = authored.get(node.id);
        return [node.id, { x: at.x, y: at.y }];
      }),
    );
  } else {
    const autoPositions = await elkLayout(level, sizes, labelSize);
    positions = authored.size ? withAuthored(autoPositions, level, sizes, authored) : autoPositions;
  }

  const frameRects = new Map();
  for (const frame of frameDefs) {
    const rect = frameRect(frame, positions, sizes);
    if (rect) frameRects.set(frame.id, rect);
  }
  const bounds = boundsOf(positions, sizes, frames);
  return { positions, frames: frameRects, bounds };
}

/**
 * Lays out a parsed flowchart page using estimated box and label sizes, matching how headless
 * callers (`check.mjs`, `layout.mjs`, `test/routes.test.mjs`) lay out a page without a DOM.
 */
export async function layoutPage(
  page,
  authored = new Map(page.mermaid.positions.map(({ id, x, y }) => [id, { x, y }])),
) {
  const { nodes, frames = [], edges, noteLinks, direction } = page.mermaid;
  const sizes = new Map(nodes.map((n) => [n.id, estimateNodeSize(n)]));
  const labelSize = estimateLabelSize;
  const level = { nodes, frames, edges, noteLinks, direction, sizes, labelSize, authored };
  const laid = await layoutLevel(level);
  const rects = new Map(
    nodes.map((n) => [
      n.id,
      {
        x: laid.positions.get(n.id).x,
        y: laid.positions.get(n.id).y,
        w: sizes.get(n.id).width,
        h: sizes.get(n.id).height,
      },
    ]),
  );
  const titleWidth = (label) => label.length * 8;
  const noteIds = new Set(nodes.filter((n) => n.kind === "note").map((n) => n.id));
  return {
    level,
    positions: laid.positions,
    bounds: laid.bounds,
    rects,
    sizes,
    labelSize,
    titleWidth,
    noteIds,
  };
}
