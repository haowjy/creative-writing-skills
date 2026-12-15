import { DOCUMENTS, NAV, storageKey, TITLE } from "./config.js";
import { docHash } from "./markdown.js";
import { currentTheme, el, onThemeChange, panelButton, pinTheme } from "./shell.js";

const RAIL_KEY = storageKey("rail");
const ICONS = {
  panelLeft:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/></svg>',
  brand:
    '<svg class="brand-mark" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><path d="M10 6.5h4M17.5 10v4"/></svg>',
  sun: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
  moon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
};

export function createChrome({ root, host, levels, navLevels, searchTrigger, go, setMode }) {
  const narrowScreen = matchMedia("(max-width: 719px)");
  const mobileRailQuery = matchMedia("(max-width: 899px)");
  const railButtons = new Map();

  let desktopRailCollapsed = false;
  try {
    if (localStorage.getItem(RAIL_KEY) === "collapsed") desktopRailCollapsed = true;
  } catch {
    // No storage: expanded for this visit.
  }
  let mobileRailOpen = false;

  function syncRailState() {
    const isMobile = mobileRailQuery.matches;
    root.classList.toggle("is-rail-collapsed", !isMobile && desktopRailCollapsed);
    root.classList.toggle("is-rail-open-mobile", isMobile && mobileRailOpen);
    railBackdrop.hidden = !(isMobile && mobileRailOpen);
    const expanded = isMobile ? mobileRailOpen : !desktopRailCollapsed;
    railToggleBtn.setAttribute("aria-expanded", String(expanded));
  }

  function setMobileRailOpen(open) {
    mobileRailOpen = open;
    syncRailState();
  }

  function toggleRail() {
    if (mobileRailQuery.matches) {
      mobileRailOpen = !mobileRailOpen;
    } else {
      desktopRailCollapsed = !desktopRailCollapsed;
      try {
        localStorage.setItem(RAIL_KEY, desktopRailCollapsed ? "collapsed" : "expanded");
      } catch {
        // Not remembered; holds for this visit.
      }
    }
    syncRailState();
  }

  function buildRailTree() {
    const childrenOf = new Map();
    for (const level of levels.values()) {
      const parentId = level.trail.at(-1)?.hash.slice(1);
      if (parentId && levels.has(parentId)) {
        if (!childrenOf.has(parentId)) childrenOf.set(parentId, []);
        childrenOf.get(parentId).push(level.id);
      }
    }

    const rootIds = [];
    const seenRoots = new Set();
    for (const r of navLevels) {
      const level = levels.get(r.id);
      if (level && level.trail.length === 0 && !seenRoots.has(r.id)) {
        rootIds.push(r.id);
        seenRoots.add(r.id);
      }
    }
    for (const level of levels.values()) {
      if (level.trail.length === 0 && !seenRoots.has(level.id)) {
        rootIds.push(level.id);
        seenRoots.add(level.id);
      }
    }

    function buildLevelNode(levelId) {
      const level = levels.get(levelId);
      const boxCount = (level.page.mermaid?.nodes ?? []).filter((n) => n.kind !== "note").length;
      const btn = el(
        "button",
        {
          type: "button",
          class: "rail-item",
          "data-nav-id": levelId,
          onclick: () => {
            go(`#${levelId}`);
            if (mobileRailQuery.matches) setMobileRailOpen(false);
          },
        },
        el("span", { class: "rail-item-title" }, level.title),
        el("span", { class: "rail-count", "aria-label": `${boxCount} boxes` }, String(boxCount)),
      );
      railButtons.set(levelId, btn);
      const children = childrenOf.get(levelId) ?? [];
      const li = el("li", null, btn);
      if (children.length) {
        li.append(
          el(
            "ul",
            { class: "rail-children" },
            children.map((cid) => buildLevelNode(cid)),
          ),
        );
      }
      return li;
    }

    const sections = [];
    if (rootIds.length) {
      sections.push(
        el(
          "section",
          { class: "rail-group" },
          el("div", { class: "rail-group-label" }, "Architecture"),
          el(
            "ul",
            { class: "rail-list" },
            rootIds.map((id) => buildLevelNode(id)),
          ),
        ),
      );
    }

    const exploreItems = ["journeys", "machines", "dependencies"]
      .filter((key) => NAV[key])
      .map((key) => {
        const btn = el(
          "button",
          {
            type: "button",
            class: "rail-item",
            "data-nav-id": key,
            onclick: () => {
              go(`#${key}`);
              if (mobileRailQuery.matches) setMobileRailOpen(false);
            },
          },
          el("span", { class: "rail-item-title" }, NAV[key]),
        );
        railButtons.set(key, btn);
        return el("li", null, btn);
      });

    if (exploreItems.length) {
      sections.push(
        el(
          "section",
          { class: "rail-group" },
          el("div", { class: "rail-group-label" }, "Explore"),
          el("ul", { class: "rail-list" }, exploreItems),
        ),
      );
    }

    if (DOCUMENTS.length) {
      sections.push(
        el(
          "section",
          { class: "rail-group" },
          el("div", { class: "rail-group-label" }, "Docs"),
          el(
            "ul",
            { class: "rail-list" },
            DOCUMENTS.map((doc) =>
              el(
                "li",
                null,
                el(
                  "a",
                  {
                    class: "rail-item",
                    href: docHash(doc.path),
                    onclick: () => {
                      if (mobileRailQuery.matches) setMobileRailOpen(false);
                    },
                  },
                  el("span", { class: "rail-item-title" }, doc.title),
                ),
              ),
            ),
          ),
        ),
      );
    }

    return el(
      "aside",
      { class: "nav-rail", "aria-label": "Atlas navigation" },
      el("div", { class: "rail-scroll" }, sections),
    );
  }

  function renderTopbarCrumbs(trail, currentLabel) {
    const frag = document.createDocumentFragment();
    for (const t of trail) {
      frag.append(
        el(
          "button",
          {
            type: "button",
            onclick: () => go(t.hash, { transition: { direction: "up", box: t.box } }),
          },
          t.title,
        ),
        el("span", { class: "crumb-sep", "aria-hidden": "true" }, "›"),
      );
    }
    frag.append(el("span", { "aria-current": "page" }, currentLabel));
    topbarCrumbs.replaceChildren(frag);
  }

  const railToggleBtn = el("button", {
    type: "button",
    class: "icon-button",
    "aria-label": "Toggle sidebar",
    title: "Toggle sidebar ([)",
    "aria-expanded": "true",
    onclick: toggleRail,
  });
  railToggleBtn.innerHTML = ICONS.panelLeft;

  const brand = el("a", { class: "brand", href: `#${navLevels[0].id}`, title: TITLE });
  brand.innerHTML = ICONS.brand;
  brand.append(el("span", { class: "brand-name" }, TITLE));

  const topbarCrumbs = el("nav", { class: "topbar-crumbs", "aria-label": "Breadcrumb" });

  const modes = ["read", "map"].map((m) =>
    el(
      "button",
      { type: "button", "data-mode": m, onclick: () => setMode(m) },
      m === "read" ? "Read" : "Map",
    ),
  );
  const toggle = el("div", { class: "segmented", role: "group", "aria-label": "View" }, modes);

  const themeBtn = el("button", {
    type: "button",
    class: "icon-button",
    "aria-label": "Switch theme",
    title: "Switch theme",
    onclick: () => pinTheme(currentTheme() === "dark" ? "light" : "dark"),
  });
  const syncTheme = () => {
    const dark = currentTheme() === "dark";
    themeBtn.innerHTML = dark ? ICONS.sun : ICONS.moon;
    const label = dark ? "Switch to light theme" : "Switch to dark theme";
    themeBtn.setAttribute("aria-label", label);
    themeBtn.title = label;
    themeBtn.setAttribute("aria-pressed", String(dark));
  };
  onThemeChange(syncTheme);
  syncTheme();

  const header = el(
    "header",
    { class: "topbar" },
    el(
      "div",
      { class: "topbar-left" },
      railToggleBtn,
      el("span", { class: "topbar-sep", "aria-hidden": "true" }),
      brand,
      el("span", { class: "topbar-crumb-sep", "aria-hidden": "true" }, "/"),
      topbarCrumbs,
    ),
    el("div", { class: "topbar-right" }, searchTrigger, toggle, panelButton, themeBtn),
  );

  const navRail = buildRailTree();
  const railBackdrop = el("div", {
    class: "rail-backdrop",
    hidden: true,
    onclick: () => setMobileRailOpen(false),
  });
  const workspaceShell = el("div", { class: "workspace-shell" }, navRail, railBackdrop, host);

  mobileRailQuery.addEventListener("change", () => setMobileRailOpen(false));
  syncRailState();

  let pageKind;
  function syncPanelButton() {
    panelButton.hidden = narrowScreen.matches || pageKind !== "journeys";
  }
  narrowScreen.addEventListener("change", syncPanelButton);

  /** Updates active rail item, topbar breadcrumbs, Read | Map toggle, and the journeys panel button. */
  function sync(r, mode) {
    const level = r.kind === "level" ? levels.get(r.id) : null;
    const activeNavId = level ? level.id : r.kind === "journeys" ? "journeys" : r.section;

    for (const [id, btn] of railButtons) {
      if (id === activeNavId) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    }

    if (level) {
      renderTopbarCrumbs(level.trail, level.title);
    } else if (r.kind === "journeys") {
      renderTopbarCrumbs([], NAV.journeys ?? "Journeys");
    } else if (r.kind === "read") {
      if (r.flow) {
        renderTopbarCrumbs(
          [{ title: NAV.journeys ?? "Journeys", hash: "#journeys" }],
          r.key.replace(/^flows\//, ""),
        );
      } else {
        renderTopbarCrumbs([], NAV[r.section] ?? r.section);
      }
    }

    toggle.hidden = r.kind !== "level";
    // The map's toolbar has its own panel button; the journeys view has none, so it uses this one.
    pageKind = r.kind;
    syncPanelButton();
    for (const b of modes) b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
    document.title = `${level?.page.title ?? (NAV[r.section] || (r.kind === "journeys" ? NAV.journeys : "Atlas"))}${level?.page.view ? ` · ${level.page.view}` : ""} · ${TITLE}`;
  }

  return {
    elements: [header, workspaceShell],
    sync,
    renderTopbarCrumbs,
    toggleRail,
    closeMobileRail() {
      if (!mobileRailOpen) return false;
      setMobileRailOpen(false);
      return true;
    },
  };
}
