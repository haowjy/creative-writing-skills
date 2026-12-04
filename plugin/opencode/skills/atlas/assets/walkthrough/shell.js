const esc = (str) => String(str)
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const fmtTime = (s) => {
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  const whole = Math.floor(rem);
  const frac = Math.round((rem - whole) * 10);
  return frac > 0 && s < 10
    ? `${mins}:${String(whole).padStart(2, "0")}.${frac}`
    : `${mins}:${String(whole).padStart(2, "0")}`;
};
const nodeEl = (group, node) =>
  document.querySelector(`.node-g[data-inspector="${CSS.escape(group)}"][data-node="${CSS.escape(node)}"]`);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const ICON = {
  play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l12.5-7.5z"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 4h4.5v16H6zm7.5 0H18v16h-4.5z"/></svg>`,
  zoomIn: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6"/></svg>`,
  zoomOut: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21M7.5 10.5h6"/></svg>`
};

function renderInspector(node, el, childTitle) {
  const { inspector, node: id } = node.dataset;
  const data = INSPECTORS[inspector]?.[id];
  if (!data || !el) return;
  const pillHtml = data.pill && data.pill[1]
    ? `<span class="pill ${esc(data.pill[0])}">${esc(data.pill[1])}</span>`
    : "";
  const refs = data.refs || data.paths || [];
  const refsHtml = refs.length
    ? `<div class="inspector-refs"><span>References</span>${refs.map(p => `<code>${esc(p)}</code>`).join("")}</div>`
    : "";
  el.innerHTML = `
    <div class="inspector-kicker"><span>${esc(data.kicker ?? "")}</span>${pillHtml}</div>
    <h3 class="inspector-title">${esc(data.title)}</h3>
    ${data.body ? `<p class="inspector-body">${esc(data.body)}</p>` : ""}
    ${data.bullets?.length ? `<ul class="inspector-list">${data.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
    ${refsHtml}
    ${childTitle ? `<button type="button" class="jump" data-map-open="${esc(node.dataset.opens)}">Open ${esc(childTitle)} →</button>` : ""}
  `;
}

function selectNode(node) {
  const group = node.dataset.inspector;
  const layer = node.closest(".map-layer");
  const host = layer && maps.get(layer.closest(".map-host"));
  const siblings = layer
    ? layer.querySelectorAll(".node-g")
    : document.querySelectorAll(`.node-g[data-inspector="${CSS.escape(group)}"]`);
  siblings.forEach(n => {
    n.classList.toggle("selected", n === node);
    n.setAttribute("aria-pressed", String(n === node));
  });
  const details = layer?.querySelector(".map-inspector") ?? document.getElementById("inspector-" + group);
  renderInspector(node, details, host?.title(node.dataset.opens));
}

// Each embedded map has its own trail, selection and zoom, even when two embeds share a level.
function mapNavigator(host) {
  const layers = new Map([...host.querySelectorAll(".map-layer")].map(layer => [layer.dataset.mapLayer, layer]));
  const root = layers.keys().next().value;
  const bar = host.querySelector(".map-bar");
  const crumbs = bar.querySelector(".map-crumbs");
  const zoomOut = host.querySelector('[data-map-zoom="-1"]');
  const zoomIn = host.querySelector('[data-map-zoom="1"]');
  const zooms = [1, 1.4, 2, 2.8, 4];
  const title = id => layers.get(id)?.dataset.mapTitle;
  let trail = [root];
  const current = () => layers.get(trail.at(-1));
  const viewport = () => current().querySelector(".map-viewport");
  const zoom = () => Number(viewport().dataset.zoom ?? 0);

  function syncZoomButtons() {
    zoomOut.disabled = zoom() === 0;
    zoomIn.disabled = zoom() === zooms.length - 1;
  }

  function show(path) {
    trail = path;
    for (const layer of layers.values()) layer.hidden = layer !== current();
    crumbs.innerHTML = trail.map((id, index) => {
      const label = esc(title(id));
      return index === trail.length - 1 ? `<span aria-current="page">${label}</span>`
        : `<button type="button" data-map-back="${index}">${label}</button>`;
    }).join('<span aria-hidden="true">/</span>');
    if (!current().querySelector(".node-g.selected")) selectNode(current().querySelector(".node-g"));
    syncZoomButtons();
  }

  function open(id) {
    const ancestor = trail.indexOf(id);
    show(ancestor < 0 ? [...trail, id] : trail.slice(0, ancestor + 1));
    bar.scrollIntoView({ block: "nearest" });
    viewport().focus({ preventScroll: true });
  }

  function setZoom(action) {
    const el = viewport();
    const svg = el.firstElementChild;
    const next = action === 0 ? 0 : clamp(zoom() + action, 0, zooms.length - 1);
    const x = (el.scrollLeft + el.clientWidth / 2) / svg.clientWidth;
    const y = (el.scrollTop + el.clientHeight / 2) / svg.clientHeight;
    el.dataset.zoom = next;
    svg.style.width = svg.style.height = `${zooms[next] * 100}%`;
    el.scrollTo(next ? x * svg.clientWidth - el.clientWidth / 2 : 0,
                next ? y * svg.clientHeight - el.clientHeight / 2 : 0);
    syncZoomButtons();
  }

  let drag = null;
  let suppressClick = false;
  const canPan = el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;

  function endDrag() {
    if (!drag) return;
    const { el, moved } = drag;
    drag = null;
    el.classList.remove("is-dragging");
    if (moved) {
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
    }
  }

  host.addEventListener("pointerdown", e => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    const el = e.target.closest(".map-viewport");
    if (!el || !canPan(el)) return;
    drag = {
      el,
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startLeft: el.scrollLeft,
      startTop: el.scrollTop,
      moved: false,
    };
  });
  window.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 4) return;
      drag.moved = true;
      drag.el.classList.add("is-dragging");
    }
    drag.el.scrollLeft = drag.startLeft - dx;
    drag.el.scrollTop = drag.startTop - dy;
  });
  window.addEventListener("pointerup", e => { if (drag && e.pointerId === drag.id) endDrag(); });
  window.addEventListener("pointercancel", e => { if (drag && e.pointerId === drag.id) endDrag(); });
  host.addEventListener("click", e => {
    if (!suppressClick) return;
    suppressClick = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);

  host.addEventListener("click", e => {
    const button = e.target.closest("button");
    if (!button) return;
    const { mapOpen, mapBack, mapZoom } = button.dataset;
    if (mapOpen) open(mapOpen);
    if (mapBack !== undefined) {
      show(trail.slice(0, Number(mapBack) + 1));
      current().querySelector(".node-g.selected").focus({ preventScroll: true });
    }
    if (mapZoom !== undefined) setZoom(Number(mapZoom));
  });
  host.addEventListener("dblclick", e => {
    const id = e.target.closest(".node-g")?.dataset.opens;
    if (id) open(id);
  });
  return {
    title,
    init: () => show(trail),
    goTo(id) {
      if (id === trail.at(-1)) return;
      if (trail.includes(id)) return show(trail.slice(0, trail.indexOf(id) + 1));
      const visited = new Set([root]);
      const queue = [[root]];
      for (const path of queue) {
        if (path.at(-1) === id) return show(path);
        for (const node of layers.get(path.at(-1)).querySelectorAll("[data-opens]")) {
          const child = node.dataset.opens;
          if (visited.has(child)) continue;
          visited.add(child);
          queue.push([...path, child]);
        }
      }
    },
  };
}

const maps = new Map([...document.querySelectorAll(".map-host")].map(host => [host, mapNavigator(host)]));
for (const map of maps.values()) map.init();

document.querySelectorAll(".node-g").forEach(node => {
  node.addEventListener("click", () => selectNode(node));
  node.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectNode(node); }
  });
});

document.querySelectorAll(".node-g.selected:not(.map-layer .node-g)").forEach(selectNode);

const views = document.querySelectorAll(".view");
const navBtns = document.querySelectorAll(".topnav .nav-btn");

function showView(id) {
  pauseVideos(document.querySelector(".main"));
  views.forEach(v => v.classList.toggle("active", v.id === "view-" + id));
  navBtns.forEach(b => {
    if (b.dataset.view === id) {
      b.setAttribute("aria-current", "page");
      b.scrollIntoView({ block: "nearest", inline: "nearest" });
    } else b.removeAttribute("aria-current");
  });
  window.scrollTo({ top: 0, behavior: "instant" });
}

if (navBtns.length) views.forEach(v => v.classList.toggle("active", v.id === "view-" + navBtns[0].dataset.view));
navBtns.forEach(b => b.addEventListener("click", () => showView(b.dataset.view)));

// Phase tabs
const smTabs = document.querySelectorAll(".sm-tab");
function selectTab(tab) {
  const group = tab.closest(".sm-tabs");
  smTabs.forEach(peer => {
    if (peer.closest(".sm-tabs") !== group) return;
    peer.setAttribute("aria-selected", String(peer === tab));
    const pane = document.getElementById("sm-" + peer.dataset.sm);
    if (pane) pane.hidden = peer !== tab;
  });
}
smTabs.forEach(tab => tab.addEventListener("click", () => selectTab(tab)));

// Parse a "<group>/<node>" string (shared with Markdown Atlas's "<page>/<box>")
// or a { target: "<group>/<node>", label? } / { group, node, label? } object.
function parseMapRef(ref) {
  if (!ref) return null;
  if (typeof ref === "string") {
    const slash = ref.indexOf("/");
    if (slash <= 0 || slash === ref.length - 1) return null;
    return { group: ref.slice(0, slash), node: ref.slice(slash + 1), label: "" };
  }
  if (typeof ref === "object") {
    if (typeof ref.target === "string") {
      const parsed = parseMapRef(ref.target);
      return parsed ? { ...parsed, label: ref.label || "" } : null;
    }
    if (ref.group && ref.node) return { group: ref.group, node: ref.node, label: ref.label || "", view: ref.view };
  }
  return null;
}

// Jump to a diagram node in any view. A node already on screen is selected in place.
function goToNode(ref) {
  const link = parseMapRef(ref);
  if (!link) return;
  const node = nodeEl(link.group, link.node);
  const view = node ? node.closest(".view") : (link.view ? document.getElementById("view-" + link.view) : null);
  if (view && navBtns.length && !view.classList.contains("active")) showView(view.id.slice(5));
  if (!node) return;
  const pane = node.closest(".sm-pane");
  if (pane?.hidden) {
    const tab = [...smTabs].find(tab => pane.id === "sm-" + tab.dataset.sm);
    if (tab) selectTab(tab);
  }
  maps.get(node.closest(".map-host"))?.goTo(link.group);
  selectNode(node);
  node.scrollIntoView({ block: "center" });
  node.focus({ preventScroll: true });
}

function linkLabel(ref) {
  const link = parseMapRef(ref);
  if (!link) return "";
  const data = INSPECTORS[link.group] && INSPECTORS[link.group][link.node];
  return link.label || (data && data.title) || link.node;
}

function jumpButton(ref) {
  const link = parseMapRef(ref);
  if (!link) return null;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "jump";
  btn.textContent = `Related part: ${linkLabel(link)} →`;
  btn.addEventListener("click", e => {
    e.stopPropagation();
    if (lb.classList.contains("open")) closeLightbox(false);
    goToNode(link);
  });
  return btn;
}

// Annotated image. Inside one zoomable canvas: the image, an SVG with an evenodd
// spotlight mask plus each region's box and leader arrow, and HTML number badges.
// Below it, the numbered notes.
function calloutFigure(shot) {
  const W = Number(shot.width);
  const H = Number(shot.height);
  const regions = (shot.regions || []).map(r => ({
    ...r, x: Number(r.x), y: Number(r.y), w: Number(r.w), h: Number(r.h)
  }));
  const byId = Object.fromEntries(regions.map(r => [r.id, r]));
  const fig = document.createElement("div");
  fig.className = "co-figure";
  fig.style.setProperty("--co-ar", W / H);

  const shapes = [];
  const badges = [];
  regions.forEach((r, i) => {
    const { x, y, w, h } = r;
    let bx = x, by = y, line = "";
    if (Array.isArray(r.arrow)) {
      const fx = Number(r.arrow[0]), fy = Number(r.arrow[1]);
      const ex = clamp(fx, x, x + w), ey = clamp(fy, y, y + h);
      if (ex !== fx || ey !== fy) {
        line = `<line class="co-arrow" x1="${fx}" y1="${fy}" x2="${ex}" y2="${ey}" marker-end="url(#co-head)" />`;
      }
      bx = fx;
      by = fy;
    }
    const colorStyle = r.color ? `--co-color:${esc(r.color)};` : "";
    shapes.push(
      `<g class="co-region" data-co="${esc(r.id)}"${colorStyle ? ` style="${colorStyle}"` : ""}>${line}` +
      `<rect class="co-box" x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.round(W * 0.008)}" /></g>`
    );
    badges.push(
      `<button type="button" class="co-badge" data-co="${esc(r.id)}" aria-pressed="false" aria-label="${i + 1}. ${esc(r.label)}" ` +
      `style="${colorStyle ? `${colorStyle}background:var(--co-color);` : ""}left: clamp(12px, ${(bx / W) * 100}%, calc(100% - 12px)); top: clamp(12px, ${(by / H) * 100}%, calc(100% - 12px));">${i + 1}</button>`
    );
  });

  fig.innerHTML = `
    <div class="co-frame">
      <div class="co-canvas">
        <img src="${esc(shot.image)}" alt="${esc(shot.title)}" width="${W}" height="${H}" />
        <svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="co-mask" fill-rule="evenodd" d="" />${shapes.join("")}</svg>
        ${badges.join("")}
      </div>
      <button type="button" class="co-zoom" aria-pressed="false" hidden></button>
    </div>
    <ol class="co-legend">
      ${regions.map((r, i) => `
        <li data-co="${esc(r.id)}"${r.color ? ` style="--co-color:${esc(r.color)};"` : ""}>
          <button type="button" class="co-item" data-co="${esc(r.id)}" aria-pressed="false">
            <span class="co-num" aria-hidden="true"${r.color ? ` style="background:var(--co-color);"` : ""}>${i + 1}</span>
            <span class="co-text"><span class="co-label">${esc(r.label)}</span>${r.note ? `<span class="co-note">${esc(r.note)}</span>` : ""}${r.code ? `<code class="co-code">${esc(r.code)}</code>` : ""}</span>
          </button>
        </li>`).join("")}
    </ol>
  `;
  regions.forEach(r => {
    const btn = r.map && jumpButton(r.map);
    if (btn) fig.querySelector(`li[data-co="${CSS.escape(r.id)}"]`).append(btn);
  });

  const canvas = fig.querySelector(".co-canvas");
  const mask = fig.querySelector(".co-mask");
  const zoomBtn = fig.querySelector(".co-zoom");

  // The image outside the region's padded, rounded rectangle; evenodd cuts the hole.
  const maskPath = (r) => {
    const pad = Math.max(4, W * 0.006);
    const x1 = Math.max(0, r.x - pad), y1 = Math.max(0, r.y - pad);
    const x2 = Math.min(W, r.x + r.w + pad), y2 = Math.min(H, r.y + r.h + pad);
    const k = Math.min(W * 0.01, (x2 - x1) / 2, (y2 - y1) / 2);
    return `M0 0H${W}V${H}H0Z` +
      `M${x1 + k} ${y1}H${x2 - k}A${k} ${k} 0 0 1 ${x2} ${y1 + k}V${y2 - k}A${k} ${k} 0 0 1 ${x2 - k} ${y2}` +
      `H${x1 + k}A${k} ${k} 0 0 1 ${x1} ${y2 - k}V${y1 + k}A${k} ${k} 0 0 1 ${x1 + k} ${y1}Z`;
  };
  // Scale that frames the region with some margin, capped at 2.2x, and a
  // translate (in % of the canvas) that centres it without showing past the edges.
  const zoomFor = (r) => {
    const s = clamp(Math.min(W / (r.w * 1.4), H / (r.h * 1.4)), 1, 2.2);
    const cx = (r.x + r.w / 2) / W, cy = (r.y + r.h / 2) / H;
    return {
      s,
      tx: clamp(0.5 - s * cx, 1 - s, 0) * 100,
      ty: clamp(0.5 - s * cy, 1 - s, 0) * 100
    };
  };

  // The pointer wins over keyboard focus, which wins over the last click.
  // Zoom follows the clicked callout and resets when it is cleared.
  let hovered = null, focused = null, chosen = null, zoomed = false;
  const idOf = (t) => { const el = t.closest("[data-co]"); return el ? el.dataset.co : null; };
  const light = () => {
    const lit = hovered || focused || chosen;
    fig.classList.toggle("has-lit", Boolean(lit));
    if (lit) mask.setAttribute("d", maskPath(byId[lit]));
    fig.querySelectorAll("[data-co]").forEach(el => el.classList.toggle("is-lit", el.dataset.co === lit));
    fig.querySelectorAll(".co-badge, .co-item").forEach(el => el.setAttribute("aria-pressed", String(el.dataset.co === chosen)));

    const z = chosen ? zoomFor(byId[chosen]) : null;
    const canZoom = Boolean(z && z.s > 1.05);
    if (!canZoom) zoomed = false;
    zoomBtn.hidden = !canZoom;
    if (canZoom) {
      const n = regions.indexOf(byId[chosen]) + 1;
      const state = zoomed ? "out" : `in-${n}`;
      // Rewriting on every hover would swap the node under the pointer and eat the click.
      if (zoomBtn.dataset.state !== state) {
        zoomBtn.dataset.state = state;
        zoomBtn.innerHTML = zoomed ? `${ICON.zoomOut}<span>Zoom out</span>` : `${ICON.zoomIn}<span>Zoom to ${n}</span>`;
      }
      zoomBtn.setAttribute("aria-pressed", String(zoomed));
      const r = byId[chosen];
      zoomBtn.classList.toggle("at-left", r.x + r.w / 2 > W / 2);
      zoomBtn.classList.toggle("at-bottom", r.y + r.h / 2 < H / 2);
    }
    canvas.style.transform = zoomed ? `translate(${z.tx}%, ${z.ty}%) scale(${z.s})` : "";
    canvas.style.setProperty("--co-zoom", zoomed ? z.s : 1);
  };
  fig.addEventListener("pointerover", e => {
    if (e.pointerType === "touch") return;
    hovered = idOf(e.target);
    light();
  });
  fig.addEventListener("pointerleave", () => { hovered = null; light(); });
  fig.addEventListener("focusin", e => {
    focused = e.target.matches(":focus-visible") ? idOf(e.target) : null;
    light();
  });
  fig.addEventListener("focusout", () => { focused = null; light(); });
  fig.addEventListener("click", e => {
    const target = e.target.closest(".co-badge, .co-item, .co-region");
    if (!target) return;
    chosen = chosen === target.dataset.co ? null : target.dataset.co;
    light();
  });
  zoomBtn.addEventListener("click", () => { zoomed = !zoomed; light(); });
  return fig;
}

// Videos pause when they leave the screen; micro clips also start when they come
// back, unless the reader paused them or prefers reduced motion.
const videoObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  const video = entry.target;
  if (entry.intersectionRatio < 0.4) { video.pause(); return; }
  if (video.dataset.micro === "true" && video.dataset.userPaused !== "true" && !reduceMotion.matches) playVideo(video);
}), { threshold: [0, 0.4] });

function playVideo(video) {
  const playing = video.play();
  if (playing) playing.catch(() => {});
}
function pauseVideos(root) {
  root.querySelectorAll("video").forEach(v => v.pause());
}
// Call before removing a subtree that may hold videos.
function dropVideos(root) {
  root.querySelectorAll("video").forEach(v => { v.pause(); videoObserver.unobserve(v); });
}

// Video sized to the clip's own shape, with a chapter timeline under it and a
// live caption strip (works over file://, where <track> files may be blocked).
// `micro: true` makes a muted loop that plays like an animated screenshot.
function videoFigure(v) {
  const fig = document.createElement("div");
  const micro = v.micro === true;
  fig.className = micro ? "vid is-micro" : "vid";
  const chapters = (v.chapters || []).map(c => ({ time: Number(c.time), label: c.label }));
  const captions = v.captions || [];
  const hasCaptions = captions.length > 0 || Boolean(v.vtt);
  // A segment before the first chapter keeps the timeline true to time.
  const lead = chapters.length && chapters[0].time > 0;
  fig.innerHTML = `
    <div class="vid-stage">
      <video playsinline preload="metadata" ${micro ? "muted loop" : "controls"} ${v.poster ? `poster="${esc(v.poster)}"` : ""} aria-label="${esc(v.alt || "")}">
        <source src="${esc(v.src)}" type="video/mp4" />
        ${v.vtt ? `<track kind="captions" src="${esc(v.vtt)}" srclang="en" label="Captions" default />` : ""}
      </video>
      ${micro ? `
        <button type="button" class="vid-play" aria-label="Play clip">${ICON.play}</button>
        <button type="button" class="vid-state" aria-label="Pause clip" hidden>${ICON.pause}<span>Pause</span></button>` : ""}
    </div>
    <p class="vid-missing" hidden>Video not found: <code>${esc(v.src)}</code></p>
    ${chapters.length || hasCaptions ? `
      <div class="vid-bar">
        ${chapters.length ? `
          <div class="vid-timeline">
            <div class="vid-track" aria-hidden="true">
              ${lead ? `<span class="vid-seg" data-start="0"><span class="vid-seg-fill"></span></span>` : ""}
              ${chapters.map(c => `<span class="vid-seg" data-start="${c.time}"><span class="vid-seg-fill"></span></span>`).join("")}
            </div>
            <div class="vid-chapters" role="group" aria-label="Chapters">
              ${lead ? `<span class="vid-gap"></span>` : ""}
              ${chapters.map(c => `<button type="button" class="chapter" data-time="${c.time}" title="${fmtTime(c.time)} ${esc(c.label)}"><span class="t">${fmtTime(c.time)}</span><span class="chapter-label">${esc(c.label)}</span></button>`).join("")}
            </div>
          </div>` : ""}
        ${hasCaptions ? `<button type="button" class="cc-btn" aria-pressed="true">Captions</button>` : ""}
      </div>` : ""}
    ${captions.length ? `<p class="vid-caption"></p>` : ""}
  `;
  const video = fig.querySelector("video");
  const strip = fig.querySelector(".vid-caption");
  const ccBtn = fig.querySelector(".cc-btn");
  const track = fig.querySelector(".vid-track");
  const segs = [...fig.querySelectorAll(".vid-seg")];
  const fills = segs.map(s => s.firstElementChild);
  const chapterBtns = [...fig.querySelectorAll(".chapter")];
  const spacer = fig.querySelector(".vid-gap");
  const segEnd = (i) => (i + 1 < segs.length ? Number(segs[i + 1].dataset.start) : video.duration);

  // Each chapter's share of the track is its share of the clip.
  const layout = () => {
    if (video.videoWidth && video.videoHeight) fig.style.setProperty("--vid-ar", video.videoWidth / video.videoHeight);
    if (!Number.isFinite(video.duration)) return;
    segs.forEach((s, i) => {
      const span = Math.max(0.001, segEnd(i) - Number(s.dataset.start));
      s.style.flexGrow = span;
    });
  };
  const sync = () => {
    const t = video.currentTime;
    if (strip) {
      const cue = captions.find(c => t >= c.start && t < c.end);
      strip.textContent = cue ? cue.text : "";
    }
    if (Number.isFinite(video.duration)) {
      segs.forEach((s, i) => {
        const start = Number(s.dataset.start);
        fills[i].style.width = `${clamp((t - start) / (segEnd(i) - start), 0, 1) * 100}%`;
      });
    }
    let current = -1;
    chapterBtns.forEach((b, i) => { if (t >= Number(b.dataset.time)) current = i; });
    chapterBtns.forEach((b, i) => b.setAttribute("aria-current", String(i === current)));
  };
  video.addEventListener("loadedmetadata", () => { layout(); sync(); });
  video.addEventListener("timeupdate", sync);
  video.addEventListener("seeked", sync);
  fig.querySelector("source").addEventListener("error", () => {
    fig.querySelector(".vid-missing").hidden = false;
  });

  const seek = (t) => {
    video.currentTime = t;
    sync();
  };
  chapterBtns.forEach(b => b.addEventListener("click", () => {
    seek(Number(b.dataset.time));
    playVideo(video);
  }));
  if (track) {
    // Scrub: the pointer's spot within a segment maps to time within that chapter.
    const seekTo = (x) => {
      if (!Number.isFinite(video.duration)) return;
      let i = segs.findLastIndex(s => s.getBoundingClientRect().left <= x);
      if (i < 0) i = 0;
      const box = segs[i].getBoundingClientRect();
      const start = Number(segs[i].dataset.start);
      seek(start + clamp((x - box.left) / box.width, 0, 1) * (segEnd(i) - start));
    };
    track.addEventListener("pointerdown", e => {
      e.preventDefault();
      track.setPointerCapture(e.pointerId);
      seekTo(e.clientX);
    });
    track.addEventListener("pointermove", e => {
      if (track.hasPointerCapture(e.pointerId)) seekTo(e.clientX);
    });
  }
  if (ccBtn) ccBtn.addEventListener("click", () => {
    const on = ccBtn.getAttribute("aria-pressed") !== "true";
    ccBtn.setAttribute("aria-pressed", String(on));
    if (strip) strip.hidden = !on;
    [...video.textTracks].forEach(t => { t.mode = on ? "showing" : "hidden"; });
  });

  if (micro) {
    video.dataset.micro = "true";
    const playBtn = fig.querySelector(".vid-play");
    const stateBtn = fig.querySelector(".vid-state");
    const toggle = () => {
      if (video.paused) { video.dataset.userPaused = "false"; playVideo(video); }
      else { video.dataset.userPaused = "true"; video.pause(); }
    };
    const showState = () => {
      playBtn.hidden = !video.paused;
      stateBtn.hidden = video.paused;
    };
    video.addEventListener("click", toggle);
    playBtn.addEventListener("click", toggle);
    stateBtn.addEventListener("click", toggle);
    video.addEventListener("play", showState);
    video.addEventListener("pause", showState);
  }
  videoObserver.observe(video);
  sync();
  return fig;
}

// Step sequence: one step at a time, or every step in one scroll.
const stepper = document.getElementById("stepper");
const stepBody = document.getElementById("stepBody");
const stepCount = document.getElementById("stepCount");
const stepDots = document.getElementById("stepDots");
const stepPrev = document.getElementById("stepPrev");
const stepNext = document.getElementById("stepNext");
const modeBtns = stepper?.querySelectorAll(".mode-btn");
let stepIndex = 0;
let stepMode = "step";

// Title, caption, media and related-part button for one step.
function stepParts(step, number) {
  const title = document.createElement("h2");
  title.className = "step-title";
  title.tabIndex = -1;
  if (number) {
    const num = document.createElement("span");
    num.className = "step-num";
    num.textContent = number;
    title.append(num);
  }
  title.append(step.title);
  const caption = document.createElement("p");
  caption.className = "step-caption";
  caption.textContent = step.caption;
  const parts = [title, caption];
  const mediaList = Array.isArray(step.media)
    ? step.media
    : step.type === "video" && step.video
      ? [{ type: "video", video: step.video }]
      : step.shot
        ? [{ type: "callout", shot: step.shot }]
        : [];
  mediaList.forEach(m => {
    if (mediaList.length > 1 && m.label) {
      const lbl = document.createElement("p");
      lbl.className = "step-media-label";
      lbl.textContent = m.label;
      parts.push(lbl);
    }
    if (m.type === "video" && m.video) parts.push(videoFigure(m.video));
    else if (m.shot) parts.push(calloutFigure(m.shot));
  });
  const btn = step.diagramLink && jumpButton(step.diagramLink);
  if (btn) parts.push(btn);
  return parts;
}

function renderStep(i) {
  const focusInBody = stepBody.contains(document.activeElement);
  stepIndex = clamp(i, 0, STEPS.length - 1);
  const step = STEPS[stepIndex];
  dropVideos(stepBody);
  const parts = stepParts(step);
  stepBody.replaceChildren(...parts);
  // A diagram placed in this view highlights the step's part in place.
  const link = parseMapRef(step.diagramLink);
  const node = link && nodeEl(link.group, link.node);
  if (node && node.closest("#view-steps")) selectNode(node);

  stepCount.textContent = `Step ${stepIndex + 1} of ${STEPS.length}`;
  stepDots.querySelectorAll(".step-dot").forEach((d, n) => {
    d.classList.toggle("done", n < stepIndex);
    if (n === stepIndex) d.setAttribute("aria-current", "step");
    else d.removeAttribute("aria-current");
  });
  const hadFocus = document.activeElement;
  stepPrev.disabled = stepIndex === 0;
  stepNext.disabled = stepIndex === STEPS.length - 1;
  if (hadFocus === stepPrev && stepPrev.disabled) stepNext.focus();
  else if (hadFocus === stepNext && stepNext.disabled) stepPrev.focus();
  else if (focusInBody) parts[0].focus({ preventScroll: true });
}

function renderAllSteps() {
  dropVideos(stepBody);
  stepBody.replaceChildren(...STEPS.map((step, i) => {
    const item = document.createElement("article");
    item.className = "step-item";
    item.append(...stepParts(step, String(i + 1).padStart(2, "0")));
    return item;
  }));
  stepCount.textContent = `${STEPS.length} steps`;
}

function setStepMode(mode) {
  stepMode = mode;
  stepper.dataset.mode = mode;
  modeBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
  if (mode === "all") renderAllSteps();
  else renderStep(stepIndex);
}

// Evidence gallery & filtering
const galleryGrid = document.getElementById("galleryGrid");
const filterBar = document.getElementById("filterBar");

function renderGallery(filter) {
  galleryGrid.innerHTML = EVIDENCE.map((s, i) => {
    if (filter !== "all" && s.cat !== filter) return "";
    const thumb = s.type === "video" ? s.video.poster : s.type === "callout" ? s.shot.image : s.src;
    return `
      <div class="shot-card">
        <button type="button" class="shot-trigger${s.type === "video" ? " is-video" : ""}" data-item="${i}" aria-label="Open ${esc(s.title)}">
          ${thumb ? `<img src="${esc(thumb)}" alt="" loading="lazy" />` : ""}
          ${s.type === "video" ? `<span class="play-mark" aria-hidden="true"></span>` : ""}
        </button>
        <div class="shot-meta">
          <div class="shot-head"><span class="shot-title">${esc(s.title)}</span><span class="pill ${esc(s.pill)}">${esc(s.tag)}</span></div>
          <p class="shot-desc">${esc(s.desc)}</p>
        </div>
      </div>
    `;
  }).join("");
}

document.addEventListener("click", e => {
  const trigger = e.target.closest("[data-open-evidence]");
  if (!trigger) return;
  const item = EVIDENCE.find(ev => ev.id === trigger.dataset.openEvidence);
  if (item) openLightbox(item, trigger);
});

document.querySelectorAll('[data-count="steps"]').forEach(count => { count.textContent = STEPS.length; });
document.querySelectorAll('[data-count="evidence"]').forEach(count => { count.textContent = EVIDENCE.length; });

// Lightbox
const lb = document.getElementById("lightbox");
const lbBody = document.getElementById("lbBody");
const lbTitle = document.getElementById("lbTitle");
const lbCap = document.getElementById("lbCap");
const lbClose = document.getElementById("lbClose");
let lastFocus = null;

function openLightbox(item, trigger) {
  pauseVideos(document.querySelector(".main"));
  lastFocus = trigger;
  let content;
  if (item.type === "video") content = videoFigure(item.video);
  else if (item.type === "callout") content = calloutFigure(item.shot);
  else {
    content = document.createElement("img");
    content.src = item.src;
    content.alt = item.title;
  }
  lbBody.replaceChildren(content);
  lbTitle.textContent = item.title;
  lbCap.textContent = item.desc;
  lb.classList.add("open");
  lbClose.focus();
  if (item.type === "video" && !item.video.micro) playVideo(content.querySelector("video"));
}
function closeLightbox(restoreFocus = true) {
  dropVideos(lbBody);
  lb.classList.remove("open");
  lbBody.replaceChildren();
  if (restoreFocus && lastFocus) lastFocus.focus();
}

lbClose.addEventListener("click", () => closeLightbox());
lb.addEventListener("click", e => { if (e.target === lb) closeLightbox(); });
document.addEventListener("keydown", e => {
  if (!lb.classList.contains("open")) return;
  if (e.key === "Escape") { closeLightbox(); return; }
  if (e.key !== "Tab") return;
  // Keep Tab inside the open dialog.
  const focusable = [...lb.querySelectorAll("button, video, [tabindex]:not([tabindex='-1'])")].filter(el => !el.hidden && el.offsetParent !== null);
  const first = focusable[0], last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

// Theme toggle
const themeBtn = document.getElementById("themeBtn");
themeBtn.addEventListener("click", () => {
  const nextDark = document.documentElement.getAttribute("data-theme") !== "dark";
  document.documentElement.setAttribute("data-theme", nextDark ? "dark" : "light");
  const label = nextDark ? "Switch to light theme" : "Switch to dark theme";
  themeBtn.setAttribute("aria-label", label);
  themeBtn.title = label;
});

if (galleryGrid && filterBar) {
  const categories = [];
  EVIDENCE.forEach(item => {
    if (!categories.some(c => c.cat === item.cat)) categories.push({ cat: item.cat, tag: item.tag });
  });
  filterBar.innerHTML = [{ cat: "all", tag: "All" }, ...categories].map((c, i) => {
    const n = c.cat === "all" ? EVIDENCE.length : EVIDENCE.filter(s => s.cat === c.cat).length;
    return `<button type="button" class="filter-btn" data-filter="${esc(c.cat)}" aria-pressed="${i === 0}">${esc(c.tag)} (${n})</button>`;
  }).join("");

  filterBar.addEventListener("click", e => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    filterBar.querySelectorAll(".filter-btn").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
    renderGallery(btn.dataset.filter);
  });
  galleryGrid.addEventListener("click", e => {
    const trigger = e.target.closest(".shot-trigger");
    if (trigger) openLightbox(EVIDENCE[Number(trigger.dataset.item)], trigger);
  });
  renderGallery("all");
}

if (stepper && STEPS.length) {
  stepDots.innerHTML = STEPS.map((s, i) =>
    `<button type="button" class="step-dot" data-step="${i}" aria-label="Step ${i + 1}: ${esc(s.title)}" title="${i + 1}. ${esc(s.title)}"></button>`
  ).join("");

  modeBtns.forEach(b => b.addEventListener("click", () => setStepMode(b.dataset.mode)));
  stepPrev.addEventListener("click", () => renderStep(stepIndex - 1));
  stepNext.addEventListener("click", () => renderStep(stepIndex + 1));
  stepDots.addEventListener("click", e => {
    const dot = e.target.closest(".step-dot");
    if (dot) renderStep(Number(dot.dataset.step));
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (stepMode !== "step" || lb.classList.contains("open") || stepper.closest(".view")?.checkVisibility() === false) return;
    if (e.target.closest("input, textarea, select, video, [contenteditable], .map-host")) return;
    e.preventDefault();
    renderStep(stepIndex + (e.key === "ArrowRight" ? 1 : -1));
  });
  renderStep(0);
}
