/* Starter-only map mounting: parses inline <script type="text/atlas-map"> blocks and owns drill-down. */
import { createFullscreen, createMap } from "../atlas/js/map.js";
import { parsePage } from "../atlas/js/pages.js";

/**
 * Parses one `<script type="text/atlas-map">` into { id, title, caption, page }. A line the map
 * format rejects (an arrow without a quoted label, say) is left out of the drawing, so each one
 * is named in the console with its line.
 */
export function parseMapScript(script) {
  const id = script.dataset.id;
  const title = script.dataset.title || id;
  const caption = script.dataset.caption || "";
  const raw = script.textContent.trim();
  const heading = raw.startsWith("# ") ? "" : `# ${title}\n\n${caption ? `${caption}\n\n` : ""}`;
  const page = parsePage(heading + raw);
  if (page.problems.length) {
    // Number lines from the map's own first line, not the heading added above it.
    const added = heading.split("\n").length - 1;
    const lines = page.problems
      .map((p) => `  line ${p.line - added} of the map: ${p.message}`)
      .join("\n");
    console.warn(`Map "${id}" left out what it couldn't read:\n${lines}`);
  }
  return { id, title: page.title || title, caption, page };
}

/** Parses every `<script type="text/atlas-map">` under `root` into a Map of id -> parseMapScript's entry. */
export function parseMapScripts(root = document) {
  const pages = new Map();
  for (const script of root.querySelectorAll('script[type="text/atlas-map"]')) {
    if (script.dataset.id) pages.set(script.dataset.id, parseMapScript(script));
  }
  return pages;
}

/**
 * Mounts an interactive map host into `host` over `pages` (Map or plain object of id -> { title?, page }),
 * owning the drill-down trail, overlay breadcrumbs, parent-box lookup for zoom-out transitions,
 * single-active full screen with focus return, and Esc handling.
 */
export function mountMaps(host, pages, rootId, options = {}) {
  const pageMap = pages instanceof Map ? pages : new Map(Object.entries(pages ?? {}));
  const pageEntry = (id) => {
    const entry = pageMap.get(id);
    return entry?.page ? entry : null;
  };
  if (!host) return null;
  if (rootId && !pageEntry(rootId) && !options.lazy) return null;

  let trail = rootId && pageEntry(rootId) ? [rootId] : [];
  let currentMap = null;
  let mounted = false;

  let fs = null;
  let ownsFullscreen = false;
  let unsubFs = null;

  if (options.fullscreen !== false) {
    if (options.fullscreen && typeof options.fullscreen.set === "function") {
      fs = options.fullscreen;
      unsubFs = fs.subscribe((next) => currentMap?.setFullscreen(next));
    } else {
      const target = options.fullscreenTarget ?? host.closest?.(".map-frame") ?? host;
      const bodyClass =
        options.fullscreenBodyClass === undefined
          ? "has-fullscreen-map"
          : options.fullscreenBodyClass;
      fs = createFullscreen({
        target,
        bodyClass,
        onChange(next) {
          currentMap?.setFullscreen(next);
        },
      });
      ownsFullscreen = true;
    }
  }

  function findParentBox(parentId, childId) {
    const parent = pageEntry(parentId)?.page;
    if (!parent) return null;
    const section = parent.sections.find((s) =>
      s.items.some((it) => it.key === "Opens" && it.value.trim() === childId),
    );
    return section?.id ?? null;
  }

  function pathTo(targetId) {
    if (!rootId || !pageEntry(rootId) || !pageEntry(targetId)) return null;
    if (targetId === rootId) return [rootId];
    const visited = new Set([rootId]);
    const queue = [[rootId]];
    while (queue.length) {
      const path = queue.shift();
      const page = pageEntry(path.at(-1))?.page;
      if (!page) continue;
      for (const s of page.sections) {
        const opens = s.items.find((it) => it.key === "Opens")?.value?.trim();
        if (!opens || !pageEntry(opens) || visited.has(opens)) continue;
        const next = [...path, opens];
        if (opens === targetId) return next;
        visited.add(opens);
        queue.push(next);
      }
    }
    return null;
  }

  function buildCrumbs() {
    if (options.crumbs === false || trail.length < 2) return null;
    const nav = document.createElement("nav");
    nav.className = "crumbs";
    nav.setAttribute("aria-label", "Map breadcrumb");
    trail.forEach((id, index) => {
      if (index > 0) {
        const sep = document.createElement("span");
        sep.setAttribute("aria-hidden", "true");
        sep.textContent = "›";
        nav.append(sep);
      }
      const label = pageEntry(id)?.title || id;
      if (index === trail.length - 1) {
        const span = document.createElement("span");
        span.setAttribute("aria-current", "page");
        span.textContent = label;
        nav.append(span);
      } else {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = label;
        btn.addEventListener("click", () => {
          const box = findParentBox(trail[index], trail[index + 1]);
          openTrail(trail.slice(0, index + 1), { direction: "up", box });
        });
        nav.append(btn);
      }
    });
    return nav;
  }

  function openTrail(nextTrail, transition, selectBoxId = null) {
    if (!nextTrail?.length) return;
    const currentId = nextTrail.at(-1);
    const entry = pageEntry(currentId);
    if (!entry) return;
    trail = [...nextTrail];
    currentMap?.dispose();
    const env = {
      openLabel: (id) => pageEntry(id)?.title ?? id,
      ...(options.panelOpen !== undefined ? { panelOpen: options.panelOpen } : {}),
      ...(typeof options.env === "function" ? options.env() : options.env),
    };
    currentMap = createMap(host, {
      page: entry.page,
      path: currentId,
      crumbs: buildCrumbs(),
      transition,
      fullscreen: fs
        ? {
            active: fs.active,
            toggle: () => fs.toggle(),
          }
        : null,
      nav: {
        go: (target, opts) => {
          if (options.onOpen?.(target, opts) === true) return;
          if (!pageEntry(target)) return;
          const idx = trail.indexOf(target);
          const next = idx >= 0 ? trail.slice(0, idx + 1) : [...trail, target];
          openTrail(next, opts?.transition);
        },
        replace: options.replace,
      },
      env,
    });
    mounted = true;
    if (selectBoxId) currentMap.select(selectBoxId);
    options.onNavigate?.([...trail], { transition, selectBoxId });
  }

  function open(targetId, { transition, selectBoxId = null, trail: explicitTrail } = {}) {
    const targetTrail =
      explicitTrail ?? pathTo(targetId) ?? (pageEntry(targetId) ? [targetId] : null);
    if (!targetTrail) return false;
    if (mounted && currentMap && trail.at(-1) === targetId && !transition) {
      currentMap.select(selectBoxId);
    } else {
      openTrail(targetTrail, transition, selectBoxId);
    }
    return true;
  }

  const api = {
    get currentId() {
      return trail.at(-1) ?? null;
    },
    get isFullscreen() {
      return Boolean(fs?.active);
    },
    findParentBox,
    owns: (id) => Boolean(pathTo(id)),
    open,
    openTrail,
    select(boxId) {
      currentMap?.select(boxId);
    },
    setFullscreen(next) {
      fs?.set(next);
    },
    setPanelOpen(next) {
      currentMap?.setPanelOpen(next);
    },
    ensureMounted() {
      if (!mounted) {
        if (trail.length) openTrail(trail);
      } else {
        requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
      }
    },
    unmountMap() {
      currentMap?.dispose();
      currentMap = null;
      mounted = false;
    },
    dispose() {
      unsubFs?.();
      unsubFs = null;
      if (ownsFullscreen) fs?.dispose();
      currentMap?.dispose();
      currentMap = null;
      mounted = false;
    },
  };

  if (!options.lazy && trail.length) openTrail(trail);
  return api;
}
