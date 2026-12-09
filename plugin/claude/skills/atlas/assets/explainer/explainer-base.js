/* Shared base runtime for offline /atlas explainers.
 * Exposes globalThis.AtlasBase: saved settings, theme toggle, clipboard copy,
 * hash updates, heading slugs, wide map sizing, and embedded map-frame mounting. */
(() => {
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const WIDE_MAP = 1280;

  function readSaved(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function saveSetting(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // file:// origins may restrict storage
    }
  }

  function initTheme(btn, storageKey = "atlas-theme") {
    function apply(dark) {
      document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
      if (btn) {
        const label = dark ? "Switch to light theme" : "Switch to dark theme";
        btn.setAttribute("aria-label", label);
        btn.title = label;
      }
    }

    const saved = readSaved(storageKey);
    apply(saved ? saved === "dark" : systemDark.matches);

    function toggle() {
      const nextDark = document.documentElement.getAttribute("data-theme") !== "dark";
      apply(nextDark);
      saveSetting(storageKey, nextDark ? "dark" : "light");
      return nextDark;
    }

    btn?.addEventListener("click", toggle);

    return {
      isDark: () => document.documentElement.getAttribute("data-theme") === "dark",
      apply,
      toggle,
    };
  }

  const copyText = (text) => globalThis.AtlasMap.copyText(text);

  function setHash(hash) {
    const clean = hash.startsWith("#") ? hash : `#${hash}`;
    if (location.hash === clean) return;
    try {
      history.replaceState(null, "", clean);
    } catch {
      // Ignore on restricted origins
    }
  }

  function slugify(text, seen = new Set()) {
    const base =
      text
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-") || "section";
    let slug = base;
    let n = 2;
    while (seen.has(slug)) {
      slug = `${base}-${n++}`;
    }
    seen.add(slug);
    return slug;
  }

  function isMac() {
    return /Mac|iPhone|iPad/i.test(navigator.platform || "");
  }

  function isEditableTarget(el) {
    return (
      el instanceof HTMLElement &&
      (el.tagName === "INPUT" ||
        el.tagName === "TEXTAREA" ||
        el.tagName === "SELECT" ||
        el.isContentEditable)
    );
  }

  const wideArea = (node) => node.closest(".doc-stage") ?? document.documentElement;

  // A map frame spans up to maxWidth px, centered in the area beside any navigation
  // (the window in doc), so a map isn't confined to the text column; data-width="text"
  // keeps it in the column.
  function sizeWideMaps(root = document, { maxWidth = WIDE_MAP } = {}) {
    if (!root) return;
    for (const frame of root.querySelectorAll('.map-frame:not([data-width="text"])')) {
      const area = wideArea(frame);
      const areaLeft = area === document.documentElement ? 0 : area.getBoundingClientRect().left;
      const col = (frame.closest(".prose") ?? frame.parentElement).getBoundingClientRect();
      const gutter = area.clientWidth < 720 ? 16 : 32;
      const width = Math.min(area.clientWidth - 2 * gutter, maxWidth);
      const wide = width >= col.width + 48;
      frame.classList.toggle("is-wide", wide);
      frame.style.setProperty("--map-wide", wide ? `${width}px` : "");
      frame.style.setProperty(
        "--map-shift",
        wide ? `${areaLeft + (area.clientWidth - width) / 2 - col.left}px` : "",
      );
    }
  }

  // Collapsing the sidebar resizes the area beside it but not the window, so watch the area.
  function watchWideMaps(root) {
    if (!root) return;
    new ResizeObserver(() => sizeWideMaps(root)).observe(wideArea(root));
  }

  function mountMapFrame(frame, mapPages, options = {}) {
    const rootId = frame?.dataset?.map;
    if (!rootId || !mapPages?.has(rootId) || !globalThis.AtlasMap?.mountMaps) return null;

    let workspace = frame.querySelector(".map-workspace");
    if (!workspace) {
      workspace = document.createElement("div");
      workspace.className = "map-workspace";
      frame.append(workspace);
    }

    // On a phone the details panel would stack under the map as a tall block: it starts folded
    // behind the map's details button, and opens in place when the reader picks a box.
    const panelOpen = options.panelOpen ?? !matchMedia("(max-width: 719px)").matches;
    return globalThis.AtlasMap.mountMaps(workspace, mapPages, rootId, { ...options, panelOpen });
  }

  function mountMapFrames(root, mapPages, options = {}) {
    if (!root) return [];
    sizeWideMaps(root);
    const mounted = [];
    for (const frame of root.querySelectorAll(".map-frame[data-map]")) {
      const ctrl = mountMapFrame(frame, mapPages, options);
      if (ctrl) mounted.push(ctrl);
    }
    return mounted;
  }

  globalThis.AtlasBase = {
    readSaved,
    saveSetting,
    initTheme,
    copyText,
    setHash,
    slugify,
    isMac,
    isEditableTarget,
    sizeWideMaps,
    watchWideMaps,
    mountMapFrame,
    mountMapFrames,
  };
})();
