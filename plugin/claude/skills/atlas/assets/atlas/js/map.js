import { adjustablePanel as createAdjustablePanel, el as domEl } from "./dom.js";
import { frameShapes } from "./frames.js";
import { createFullscreen } from "./fullscreen.js";
import { fitZoom, layoutLevel, READABLE_ZOOM } from "./layout.js";
import { createLegend, createMapPanel } from "./map-panel.js";
import { boxLabelParts, item, linksOf } from "./pages.js";
import { routeLevel } from "./routes.js";

export { createFullscreen };

const React = globalThis.React;
const h = React.createElement;
const RF = globalThis.ReactFlow;
const { createContext, Fragment, useContext, useEffect, useMemo, useRef, useState } = React;

/** A small level is drawn no larger than this at Fit. */
const MAX_FIT_ZOOM = 1.1;
/** Room kept round the fitted drawing and the overlays. */
const FIT_PAD = 10;
/** The furthest the reader can zoom out. */
const MIN_ZOOM = 0.15;
/** Below the width where a map's details panel sits beside it (dom.js adjustablePanel). */
const PHONE = "(max-width: 719px)";
/** Text width at which an arrow's label wraps. */
const LABEL_WRAP = 124;

let nextMapId = 0;
const memoryLayouts = new Map();

/** Where the reader dragged this page's boxes: { id: { x, y } }, or {} (no storage, or nothing saved). */
function savedLayout(key) {
  if (memoryLayouts.has(key)) return memoryLayouts.get(key);
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

function saveLayout(key, positions) {
  if (positions) memoryLayouts.set(key, positions);
  else memoryLayouts.delete(key);
  try {
    if (positions) localStorage.setItem(key, JSON.stringify(positions));
    else localStorage.removeItem(key);
  } catch {
    // Not remembered across reloads; memoryLayouts still keeps it for this visit.
  }
}

/**
 * The drawn size of an arrow's label, { width, height }, before it is drawn: layout and routing
 * need it to keep labels clear. The font and padding come from the label's own CSS.
 */
function labelMeasurer(el) {
  const context = document.createElement("canvas").getContext("2d");
  const styleOf = (className) => {
    const probe = el(
      "div",
      { class: className, style: "position:absolute;visibility:hidden" },
      "x",
    );
    document.body.append(probe);
    const s = getComputedStyle(probe);
    const px = (v) => Number.parseFloat(v) || 0;
    const style = {
      font: `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`,
      line: px(s.lineHeight),
      padX: px(s.paddingLeft) + px(s.paddingRight) + px(s.borderLeftWidth) + px(s.borderRightWidth),
      padY: px(s.paddingTop) + px(s.paddingBottom) + px(s.borderTopWidth) + px(s.borderBottomWidth),
    };
    probe.remove();
    return style;
  };
  const styles = { step: styleOf("arrow-label is-step"), side: styleOf("arrow-label") };
  const cache = new Map();
  return (edge) => {
    const key = `${edge.step !== null}:${edge.label}`;
    if (cache.has(key)) return cache.get(key);
    const style = edge.step !== null ? styles.step : styles.side;
    context.font = style.font;
    const lines = [];
    for (const word of edge.label.split(/\s+/)) {
      const tried = lines.length ? `${lines.at(-1)} ${word}` : word;
      if (lines.length && context.measureText(tried).width <= LABEL_WRAP)
        lines[lines.length - 1] = tried;
      else lines.push(word);
    }
    const text = Math.max(...lines.map((l) => context.measureText(l).width));
    // Two pixels spare, so the browser's own wrapping never breaks a line the canvas kept whole.
    const size = {
      width: Math.ceil(text) + 2 + style.padX,
      height: Math.ceil(lines.length * style.line + style.padY),
    };
    cache.set(key, size);
    return size;
  };
}

/** The drawn width of a frame's label, which `.group-frame-label` sets in capitals and spaced letters. */
function titleMeasurer(el) {
  const context = document.createElement("canvas").getContext("2d");
  const probe = el("div", { class: "group-frame-label", style: "visibility:hidden" }, "x");
  const frame = el(
    "div",
    { class: "group-frame", style: "position:absolute;visibility:hidden" },
    probe,
  );
  document.body.append(frame);
  const s = getComputedStyle(probe);
  const font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  const spacing = Number.parseFloat(s.letterSpacing) || 0;
  frame.remove();
  return (label) => {
    context.font = font;
    const text = label.toUpperCase();
    return context.measureText(text).width + spacing * text.length;
  };
}

/** What a box needs to draw itself that isn't in its node: the selection. */
const Selection = createContext({ selectedId: null, linked: new Set() });

// Arrows draw their own paths (routes.js); a box keeps one handle each way only because React Flow
// draws no edge without them.
const handles = () => [
  h(RF.Handle, { key: "in", type: "target", position: RF.Position.Top, isConnectable: false }),
  h(RF.Handle, { key: "out", type: "source", position: RF.Position.Bottom, isConnectable: false }),
];

function Box({ data, id }) {
  const { selectedId, linked } = useContext(Selection);
  const { node } = data;
  const { name, role } = boxLabelParts(node.label);
  const state =
    selectedId === null
      ? ""
      : id === selectedId
        ? "is-selected"
        : linked.has(id)
          ? "is-linked"
          : "is-dim";
  return h(
    "div",
    {
      className: `card kind-${node.kind} ${data.opens ? "opens-page" : ""} ${state}`,
      title: data.opens ? "Opens its own page" : undefined,
    },
    ...handles(),
    h("div", { className: "card-label" }, name),
    role ? h("div", { className: "card-sub" }, role) : null,
  );
}

function Note({ data, id }) {
  const { selectedId, linked } = useContext(Selection);
  return h(
    "div",
    { className: `note-card ${selectedId !== null && !linked.has(id) ? "is-dim" : ""}` },
    ...handles(),
    boxLabelParts(data.node.label).name,
  );
}

function Frame({ data }) {
  const { selectedId, linked } = useContext(Selection);
  const dim = selectedId !== null && !data.nodes.some((id) => linked.has(id) || id === selectedId);
  const fractured = data.fractured === true;
  return h(
    "div",
    {
      className: `group-frame ${fractured ? "is-fractured" : ""} ${dim ? "is-dim" : ""}`,
      "aria-hidden": true,
    },
    h(
      "div",
      {
        className: "group-frame-label",
        style: data.title && { left: data.title.x, top: data.title.y },
      },
      data.label,
    ),
    fractured &&
      data.members?.map((member) =>
        h("div", {
          key: member.id,
          className: "frame-member-outline",
          style: {
            left: member.x - 4,
            top: member.y - 4,
            width: member.w + 8,
            height: member.h + 8,
          },
        }),
      ),
  );
}

const nodeTypes = { box: Box, note: Note, frame: Frame };

function Arrow({ data, markerEnd, markerStart }) {
  if (!data.route) return null;
  const { d, label } = data.route;
  return h(
    Fragment,
    null,
    h(RF.BaseEdge, { path: d, markerEnd, markerStart, interactionWidth: 0 }),
    label &&
      h(
        RF.EdgeLabelRenderer,
        null,
        h(
          "div",
          {
            className: data.labelClass,
            style: {
              transform: `translate(${label.x}px, ${label.y}px)`,
              width: label.w,
              height: label.h,
            },
          },
          data.text,
        ),
      ),
  );
}

const edgeTypes = { arrow: Arrow };

/** The arrowheads every edge refers to by id, colored from tokens by CSS. */
function Markers({ prefix }) {
  const arrow = (className) =>
    h(
      "marker",
      {
        key: className,
        id: `${prefix}-${className}`,
        viewBox: "0 0 10 10",
        refX: 9,
        refY: 5,
        markerWidth: 7,
        markerHeight: 7,
        orient: "auto-start-reverse",
        markerUnits: "strokeWidth",
      },
      h("path", { d: "M0,0 L10,5 L0,10 Z", className }),
    );
  return h(
    "svg",
    { className: "marker-defs", "aria-hidden": true, width: 0, height: 0 },
    h("defs", null, arrow("arch-arrow"), arrow("arch-arrow-step")),
  );
}

/**
 * The room the map's overlays leave: how far each edge of the drawing is covered by the buttons,
 * the breadcrumb and the legend (read from the page as it is now, so a window of any size and an
 * opened legend both count). Overlays sit in corners, so each covers the full edge it hangs from.
 */
function freeArea(diagram) {
  const outer = diagram.getBoundingClientRect();
  const cover = { top: 0, bottom: 0 };
  for (const overlay of diagram.querySelectorAll(
    ".diagram-tools, .diagram-zoom, .react-flow__controls, .legend, .crumbs",
  )) {
    if (!overlay.checkVisibility()) continue;
    const r = overlay.getBoundingClientRect();
    if (r.top + r.height / 2 < outer.top + outer.height / 2)
      cover.top = Math.max(cover.top, r.bottom - outer.top);
    else cover.bottom = Math.max(cover.bottom, outer.bottom - r.top);
  }
  const top = cover.top + FIT_PAD;
  return {
    x: 0,
    y: top,
    width: outer.width,
    height: Math.max(1, outer.height - top - cover.bottom - FIT_PAD),
  };
}

/**
 * Fit the whole level in the free area (Fit button), or, when that would drop below a readable
 * zoom (`readable: true`), open at READABLE_ZOOM showing the start of the level: on each axis the
 * layout is centered if it fits and otherwise starts at the free area's edge; when `focus` (the first
 * box of the numbered path) isn't then visible, it moves to bring `focus` to the leading edge, never
 * past the layout's far end. A page with no numbered path opens at its top-left. On a phone the
 * opening view fits the whole level, below READABLE_ZOOM if it must: a readable crop of a screen
 * that narrow shows a box or two and hides that the map goes on.
 */
function fitLevel(flow, bounds, diagram, options = {}) {
  const free = diagram && freeArea(diagram);
  if (!bounds || !free?.width) return;
  const { readable = false, focus = null, ...viewportOptions } = options;
  const fit = fitZoom(bounds, free);
  if (readable && fit < READABLE_ZOOM && !matchMedia(PHONE).matches) {
    const zoom = READABLE_ZOOM;
    const offset = (start, end, freeStart, freeSize, focusStart, focusSize) => {
      if ((end - start) * zoom <= freeSize - 2 * FIT_PAD)
        return freeStart + (freeSize - (end - start) * zoom) / 2 - start * zoom;
      const fromStart = freeStart + FIT_PAD - start * zoom;
      if (
        focusStart == null ||
        (focusStart + focusSize) * zoom + fromStart <= freeStart + freeSize - FIT_PAD
      )
        return fromStart;
      // Bring the focus in, but never past the layout's far end (step 1 sits there on RL/BT pages).
      const toEnd = freeStart + freeSize - FIT_PAD - end * zoom;
      return Math.max(freeStart + FIT_PAD - focusStart * zoom, toEnd);
    };
    const x = offset(bounds.x0, bounds.x1, free.x, free.width, focus?.x, focus?.w);
    const y = offset(bounds.y0, bounds.y1, free.y, free.height, focus?.y, focus?.h);
    flow.setViewport({ x, y, zoom }, viewportOptions);
    return;
  }
  const zoom = Math.min(fit, MAX_FIT_ZOOM);
  const [w, hgt] = [(bounds.x1 - bounds.x0) * zoom, (bounds.y1 - bounds.y0) * zoom];
  const x = free.x + (free.width - w) / 2;
  const y = free.y + (free.height - hgt) / 2;
  flow.setViewport({ x: x - bounds.x0 * zoom, y: y - bounds.y0 * zoom, zoom }, viewportOptions);
}

/**
 * Publish as `--map-fit-height` on the workspace the height the map's row needs to show the level
 * at the zoom its width allows (on a phone the width fit; elsewhere no smaller than READABLE_ZOOM,
 * as fitLevel opens it), so a short level doesn't sit in a tall empty frame. The starter's CSS caps
 * it; a level taller than the cap opens fitted whole on a phone and cropped elsewhere (fitLevel).
 * Call before fitLevel: the fit reads the resized area.
 */
function publishFitHeight(bounds, diagram) {
  const host = diagram.closest(".map-workspace");
  if (!host) return;
  if (!bounds) {
    host.style.removeProperty("--map-fit-height");
    return;
  }
  const free = freeArea(diagram);
  const chrome = diagram.getBoundingClientRect().height - free.height;
  const widthFit = (free.width - 2 * FIT_PAD) / Math.max(1, bounds.x1 - bounds.x0);
  const floor = matchMedia(PHONE).matches ? MIN_ZOOM : READABLE_ZOOM;
  const zoom = Math.max(floor, Math.min(MAX_FIT_ZOOM, widthFit));
  const height = chrome + (bounds.y1 - bounds.y0) * zoom + 2 * FIT_PAD;
  host.style.setProperty("--map-fit-height", `${Math.ceil(height)}px`);
}

function zoomToRect(flow, rect, area, zoom = 1.35, options = {}) {
  if (!rect || !area.width) return;
  flow.setViewport(
    {
      x: area.width / 2 - (rect.x + rect.w / 2) * zoom,
      y: area.height / 2 - (rect.y + rect.h / 2) * zoom,
      zoom,
    },
    options,
  );
}

function icon(d) {
  return h(
    "svg",
    {
      viewBox: "0 0 24 24",
      width: 15,
      height: 15,
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.85,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
    },
    h("path", { d }),
  );
}

function Flow({
  page,
  layoutKey,
  markerPrefix,
  selectedId,
  onChoose,
  labelSize,
  titleWidth,
  diagram,
  transition,
  arrangement,
  fullscreen,
  panelToggle,
}) {
  const { nodes: sourceNodes, frames = [], edges: sourceEdges, noteLinks } = page.mermaid;
  const flow = RF.useReactFlow();
  // The legend's "Save layout" / "Copy box positions" reads the boxes where they are now.
  arrangement.current = () =>
    new Map(
      flow
        .getNodes()
        .filter((n) => n.type !== "frame")
        .map((n) => [n.id, n.position]),
    );
  const initial = useMemo(
    () => [
      ...frames.map((frame) => ({
        id: `frame:${frame.id}`,
        type: "frame",
        position: { x: 0, y: 0 },
        data: { id: frame.id, label: frame.label, nodes: frame.nodes },
        draggable: false,
        selectable: false,
        focusable: false,
        style: { visibility: "hidden" },
      })),
      ...sourceNodes.map((node) => ({
        id: node.id,
        type: node.kind === "note" ? "note" : "box",
        position: { x: 0, y: 0 },
        data: {
          node,
          opens: Boolean(
            page.sections.find((s) => s.id === node.id)?.items.some((it) => it.key === "Opens"),
          ),
        },
        style: { visibility: "hidden" },
      })),
    ],
    [sourceNodes, frames],
  );
  const [nodes, setNodes, onNodesChange] = RF.useNodesState(initial);
  const area = RF.useStore(
    (state) => ({ width: state.width, height: state.height }),
    (a, b) => a.width === b.width && a.height === b.height,
  );
  const measured = RF.useNodesInitialized();
  // Laid out once on mount and per Reset; drags and resizes never re-run layout.
  const [placement, setPlacement] = useState({ laid: -1, reset: 0 });
  const [layoutError, setLayoutError] = useState(null);
  const laidOut = placement.laid === placement.reset;
  const areaNow = useRef(area);
  areaNow.current = area;

  useEffect(() => {
    if (!measured || laidOut) return;
    let cancelled = false;
    setLayoutError(null);
    const sizes = new Map(flow.getNodes().map((n) => [n.id, n.measured]));
    const authored = new Map(page.mermaid.positions.map(({ id, x, y }) => [id, { x, y }]));
    const saved = savedLayout(layoutKey);
    const useSaved = sourceNodes.every(
      (n) => Number.isFinite(saved[n.id]?.x) && Number.isFinite(saved[n.id]?.y),
    );
    layoutLevel({
      nodes: sourceNodes,
      frames,
      edges: sourceEdges,
      noteLinks,
      direction: page.mermaid.direction,
      sizes,
      labelSize,
      authored,
    })
      .then(({ positions, frames: layoutFrames }) => {
        if (cancelled) return;
        setNodes((current) =>
          current.map((n) => {
            if (n.type === "frame") {
              const frame = layoutFrames.get(n.data.id);
              return {
                ...n,
                position: frame ? { x: frame.x, y: frame.y } : n.position,
                style: frame ? { width: frame.w, height: frame.h } : {},
              };
            }
            return {
              ...n,
              position: useSaved ? saved[n.id] : positions.get(n.id),
              style: {},
            };
          }),
        );
        setPlacement((p) => ({ ...p, laid: p.reset }));
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Atlas layout failed:", error);
        setLayoutError(error?.message || "Could not lay out this diagram.");
      });
    return () => {
      cancelled = true;
    };
  }, [
    measured,
    laidOut,
    flow,
    page,
    sourceNodes,
    frames,
    sourceEdges,
    noteLinks,
    layoutKey,
    setNodes,
    labelSize,
  ]);

  const linked = useMemo(() => {
    const ids = new Set();
    for (const e of sourceEdges)
      if (e.from === selectedId || e.to === selectedId) ids.add(e.from).add(e.to);
    for (const l of noteLinks)
      if (l.from === selectedId || l.to === selectedId) ids.add(l.from).add(l.to);
    return ids;
  }, [sourceEdges, noteLinks, selectedId]);

  const touches = (e) => selectedId !== null && (e.from === selectedId || e.to === selectedId);
  const rects = useMemo(
    () =>
      laidOut &&
      new Map(
        nodes
          .filter((n) => n.type !== "frame")
          .map((n) => [
            n.id,
            { x: n.position.x, y: n.position.y, w: n.measured.width, h: n.measured.height },
          ]),
      ),
    [laidOut, nodes],
  );
  const frameRects = useMemo(() => {
    if (!laidOut || !rects) return new Map();
    const notes = new Set(
      sourceNodes.filter((node) => node.kind === "note").map((node) => node.id),
    );
    return frameShapes(frames, rects, titleWidth, notes);
  }, [laidOut, frames, rects, sourceNodes, titleWidth]);
  // One routing serves every selection: choosing a box changes which labels show, never where arrows run.
  const routes = useMemo(
    () =>
      rects && routeLevel({ rects, frames: frameRects, edges: sourceEdges, noteLinks, labelSize }),
    [rects, frameRects, sourceEdges, noteLinks, labelSize],
  );
  const bounds = useRef(null);
  bounds.current = routes?.bounds;
  const rectsNow = useRef(rects);
  rectsNow.current = rects;

  useEffect(() => {
    if (!laidOut) return;
    let timer;
    const firstStep = sourceEdges.filter((e) => e.step !== null).sort((a, b) => a.step - b.step)[0];
    const focus = firstStep ? (rectsNow.current?.get(firstStep.from) ?? null) : null;
    const frame = requestAnimationFrame(() => {
      publishFitHeight(bounds.current, diagram);
      const area = areaNow.current;
      const transitionRect = transition?.box && rectsNow.current?.get(transition.box);
      if (
        transitionRect &&
        transition.direction === "up" &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        zoomToRect(flow, transitionRect, area, 1.45);
        timer = setTimeout(
          () => fitLevel(flow, bounds.current, diagram, { duration: 420, readable: true, focus }),
          80,
        );
        return;
      }
      if (
        transition?.direction === "down" &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        zoomToRect(
          flow,
          transitionRect ?? {
            x: bounds.current.x0,
            y: bounds.current.y0,
            w: bounds.current.x1 - bounds.current.x0,
            h: bounds.current.y1 - bounds.current.y0,
          },
          area,
          transitionRect ? 1.45 : 1.5,
        );
        timer = setTimeout(
          () => fitLevel(flow, bounds.current, diagram, { duration: 420, readable: true, focus }),
          80,
        );
        return;
      }
      fitLevel(flow, bounds.current, diagram, { readable: true, focus });
    });
    return () => {
      cancelAnimationFrame(frame);
      if (timer) clearTimeout(timer);
    };
  }, [laidOut, placement.reset, sourceEdges, flow, diagram]);

  // The fit height and opening zoom differ on a phone, so crossing that width (a rotated phone, a
  // narrowed window) sizes and fits the level again. Other resizes keep the reader's view. A resize
  // observer, not the media query's change event: that fires before the page has laid the frame out
  // at the new width.
  useEffect(() => {
    if (!laidOut) return;
    let phone = matchMedia(PHONE).matches;
    const observer = new ResizeObserver(() => {
      if (matchMedia(PHONE).matches === phone) return;
      phone = !phone;
      publishFitHeight(bounds.current, diagram);
      fitLevel(flow, bounds.current, diagram, { readable: true });
    });
    observer.observe(diagram);
    return () => observer.disconnect();
  }, [laidOut, flow, diagram]);

  const renderedNodes = useMemo(
    () =>
      nodes.map((node) => {
        if (node.type !== "frame") return node;
        const frame = frameRects.get(node.data.id);
        return frame
          ? {
              ...node,
              position: { x: frame.x, y: frame.y },
              data: {
                ...node.data,
                fractured: frame.fractured,
                members: frame.members,
                title: { x: frame.title.x - frame.x, y: frame.title.y - frame.y },
              },
              style: { width: frame.w, height: frame.h },
            }
          : node;
      }),
    [nodes, frameRects],
  );

  useEffect(() => {
    const cleanFrames = () =>
      diagram.querySelectorAll(".react-flow__node-frame").forEach((node) => {
        node.tabIndex = -1;
        node.setAttribute("aria-hidden", "true");
      });
    const frame = requestAnimationFrame(cleanFrames);
    return () => cancelAnimationFrame(frame);
  }, [renderedNodes, diagram]);

  const edges = useMemo(
    () => [
      ...sourceEdges.map((edge, i) => {
        const step = edge.step !== null;
        const marker = `${markerPrefix}-${step ? "arch-arrow-step" : "arch-arrow"}`;
        return {
          id: `e${i}`,
          type: "arrow",
          source: edge.from,
          target: edge.to,
          data: {
            route: routes && {
              ...routes.arrows[i],
              label: selectedId === null || touches(edge) ? routes.arrows[i].label : null,
            },
            text: edge.label,
            labelClass: `arrow-label ${step ? "is-step" : ""}`,
          },
          className: [
            "edge",
            step ? "is-step" : "",
            edge.handedIn ? "is-handed-in" : "",
            touches(edge) ? "is-lit" : "",
            selectedId !== null && !touches(edge) ? "is-faded" : "",
          ].join(" "),
          markerEnd: marker,
          markerStart: edge.both ? marker : undefined,
          focusable: false,
          selectable: false,
        };
      }),
      ...noteLinks.map((l, i) => ({
        id: `n${i}`,
        type: "arrow",
        source: l.from,
        target: l.to,
        data: { route: routes && { d: routes.links[i].d, label: null } },
        className: `edge note-link ${selectedId !== null && !linked.has(l.from) && !linked.has(l.to) ? "is-faded" : ""}`,
        focusable: false,
        selectable: false,
      })),
    ],
    [sourceEdges, noteLinks, selectedId, linked, routes],
  );

  const reset = () => {
    saveLayout(layoutKey, null);
    setLayoutError(null);
    setPlacement((p) => ({ ...p, reset: p.reset + 1 }));
  };

  return h(
    Selection.Provider,
    { value: { selectedId, linked } },
    h(
      RF.ReactFlow,
      {
        nodes: renderedNodes,
        edges,
        nodeTypes,
        edgeTypes,
        onNodesChange,
        onNodeClick: (_, node) => node.type === "box" && onChoose(node.id),
        onNodeDragStop: () =>
          saveLayout(
            layoutKey,
            Object.fromEntries(
              flow
                .getNodes()
                .filter((n) => n.type !== "frame")
                .map((n) => [n.id, n.position]),
            ),
          ),
        onPaneClick: () => onChoose(null),
        nodesDraggable: true,
        nodesConnectable: false,
        elementsSelectable: false,
        minZoom: MIN_ZOOM,
        maxZoom: 2,
        proOptions: { hideAttribution: true },
        "aria-label": `${page.title} diagram`,
      },
      h(RF.Background, { variant: RF.BackgroundVariant.Dots, gap: 20, size: 1 }),
      layoutError && h("div", { className: "diagram-error", role: "alert" }, layoutError),
      h(
        RF.Panel,
        { position: "bottom-right", className: "diagram-zoom" },
        h(
          "button",
          {
            type: "button",
            className: "icon-button",
            onClick: () => flow.zoomIn({ duration: 180 }),
            "aria-label": "Zoom in",
            title: "Zoom in",
          },
          icon("M12 5v14M5 12h14"),
        ),
        h(
          "button",
          {
            type: "button",
            className: "icon-button",
            onClick: () => flow.zoomOut({ duration: 180 }),
            "aria-label": "Zoom out",
            title: "Zoom out",
          },
          icon("M5 12h14"),
        ),
      ),
      h(
        RF.Panel,
        { position: "top-right", className: "diagram-tools" },
        h(
          "button",
          {
            type: "button",
            className: "icon-button",
            onClick: () => fitLevel(flow, bounds.current, diagram),
            "aria-label": "Fit to view",
            title: "Fit to view",
          },
          icon(
            "M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2",
          ),
        ),
        h(
          "button",
          {
            type: "button",
            className: "icon-button",
            onClick: reset,
            "aria-label": "Reset layout",
            title: "Reset box positions",
          },
          icon("M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"),
        ),
        fullscreen &&
          h(
            "button",
            {
              type: "button",
              className: "icon-button",
              onClick: fullscreen.toggle,
              "data-atlas-fullscreen": "",
              "aria-pressed": String(Boolean(fullscreen.active)),
              "aria-label": fullscreen.active ? "Exit full screen" : "Full screen",
              title: fullscreen.active ? "Exit full screen (Esc)" : "Full screen",
            },
            fullscreen.active
              ? icon("M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7")
              : icon("M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"),
          ),
        panelToggle &&
          h(
            "button",
            {
              type: "button",
              className: "icon-button",
              onClick: panelToggle.toggle,
              "aria-pressed": String(Boolean(panelToggle.open)),
              "aria-label": panelToggle.open ? "Hide details" : "Show details",
              title: panelToggle.open ? "Hide details" : "Show details",
            },
            icon(
              "M18 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3ZM15 3v18",
            ),
          ),
      ),
    ),
  );
}

/**
 * Mounts the map of `page` (parsed, at repo `path`) into `host`. `nav.go(hash)` opens another
 * route; `nav.replace(hash)` changes the address without a history entry. Returns { select(id), dispose() }.
 */
export function createMap(
  host,
  { page, path = "", nav, screens, transition, crumbs, fullscreen, env = {} },
) {
  const el = env.el ?? domEl;
  const resolveRoute =
    env.route ?? ((_from, href) => ({ href, external: /^https?:\/\//i.test(href) }));
  const storageKey = env.storageKey ?? ((name) => `atlas-map:${location.pathname}:${name}`);
  const adjustablePanel =
    env.adjustablePanel ??
    ((targetHost, targetPanel) =>
      createAdjustablePanel(targetHost, targetPanel, { maxWidth: 720, minHostWidth: 720 }));
  const showPanel = env.showPanel ?? (() => setPanelOpen(true));

  const markerPrefix = `atlas-m${++nextMapId}`;
  const layoutKey = `${storageKey("layout-v2")}:${path || page.title || markerPrefix}`;
  let selected = null;
  const canvas = el("div", { class: "canvas" });
  const diagram = el("div", { class: "diagram" });
  const panel = createMapPanel({ page, path, nav, screens, env, resolveRoute, choose });
  canvas.append(diagram);
  host.replaceChildren(canvas, panel.element);
  const disposePanel = adjustablePanel(host, panel.element);

  const flowHost = el("div", { class: "flow" });
  const arrangement = { current: null };
  const legend = createLegend({
    el,
    page,
    positionsNow: () => arrangement.current?.(),
    savePositions:
      typeof env.savePositions === "function" && path
        ? async (positions) => {
            await env.savePositions(path, positions);
            saveLayout(layoutKey, null);
          }
        : null,
  });
  diagram.append(...[flowHost, crumbs, legend].filter(Boolean));
  const root = globalThis.ReactDOM.createRoot(flowHost);
  const labelSize = labelMeasurer(el);
  const titleWidth = titleMeasurer(el);
  let fsState = fullscreen
    ? { active: Boolean(fullscreen.active), toggle: fullscreen.toggle }
    : null;
  let panelOpen = env.panelOpen !== false;
  host.classList.toggle("is-panel-hidden", !panelOpen);
  const setPanelOpen = (next) => {
    next = Boolean(next);
    if (panelOpen === next) return;
    panelOpen = next;
    host.classList.toggle("is-panel-hidden", !panelOpen);
    drawn();
  };
  // A host with its own panel (the viewer) hands in its toggle; a starter's panel is the map's own.
  const panelToggle =
    env.panelToggle === false
      ? null
      : env.panelToggle
        ? {
            get open() {
              return env.panelToggle.open;
            },
            toggle: () => {
              env.panelToggle.toggle();
              drawn();
            },
          }
        : {
            get open() {
              return panelOpen;
            },
            toggle: () => setPanelOpen(!panelOpen),
          };
  const drawn = () => {
    root.render(
      h(
        RF.ReactFlowProvider,
        null,
        h(Markers, { prefix: markerPrefix }),
        h(Flow, {
          page,
          layoutKey,
          markerPrefix,
          selectedId: selected,
          onChoose: choose,
          labelSize,
          titleWidth,
          diagram,
          transition,
          arrangement,
          fullscreen: fsState,
          panelToggle,
        }),
      ),
    );
  };

  /** A click on a box: a box with Opens goes to that page, any other box is selected (and put in the address). */
  function choose(id) {
    const opens = id && opensOf(id);
    if (opens && nav?.go) return nav.go(opens, { transition: { direction: "down", box: id } });
    nav?.replace?.(
      id ? `${location.hash.split("/")[0]}/${encodeURIComponent(id)}` : location.hash.split("/")[0],
    );
    if (id) showPanel();
    select(id);
  }

  function opensOf(id) {
    const section = page.sections.find((s) => s.id === id);
    const raw = item(section, "Opens")?.value ?? "";
    if (!raw) return null;
    const link = linksOf(raw)[0];
    if (link) return resolveRoute(path, link.href)?.href ?? link.href;
    return raw.trim() || null;
  }

  function select(id) {
    selected = id;
    drawn();
    panel.select(id);
  }

  drawn();
  select(null);

  return {
    select(id) {
      if (id !== selected) select(id);
    },
    setFullscreen(active) {
      if (!fsState) return;
      fsState = { ...fsState, active: Boolean(active) };
      drawn();
    },
    setPanelOpen,
    dispose() {
      disposePanel();
      root.unmount();
    },
  };
}
