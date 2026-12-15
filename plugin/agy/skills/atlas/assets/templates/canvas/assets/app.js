/* Canvas-First Atlas glue: multi-map sidebar tree, Read | Map toggle, and full-bleed map host.
 * Shared runtimes loaded before this file:
 *   assets/atlas-map.js       (AtlasMap)   — parseMapScript, mountMaps
 *   assets/explainer-base.js  (AtlasBase)  — readSaved, saveSetting, initTheme, setHash
 *   assets/explainer-docs.js  (AtlasDocs)  — parseMarkdown, enhanceProse
 *   assets/explainer-shell.js (AtlasShell) — createSidebar, createPalette, bindShellShortcuts */
(() => {
  const { readSaved, saveSetting, initTheme, setHash } = globalThis.AtlasBase;
  const { parseMarkdown, enhanceProse } = globalThis.AtlasDocs;
  const { createSidebar, createPalette, bindShellShortcuts } = globalThis.AtlasShell;

  const appShell = document.getElementById("appShell");
  const railTree = document.getElementById("railTree");
  const topbarCrumbs = document.getElementById("topbarCrumbs");
  const modeToggle = document.getElementById("modeToggle");
  const panelToggleBtn = document.getElementById("panelToggleBtn");
  const mapWorkspace = document.getElementById("mapWorkspace");
  const readStage = document.getElementById("readStage");
  const readProse = document.getElementById("readProse");

  const brandName = document.querySelector(".brand-name")?.textContent?.trim() || "Atlas";

  initTheme(document.getElementById("themeBtn"), "canvas-atlas-theme");

  const sidebar = createSidebar({
    appShell,
    toggleBtn: document.getElementById("railToggleBtn"),
    backdrop: document.getElementById("railBackdrop"),
  });

  // ---- Parse <script type="text/atlas-map"> and <script type="text/atlas-doc"> ----

  function splitLabel(raw) {
    const [head, ...rest] = String(raw || "").split(/<br\s*\/?>/i);
    const strip = (s) => s.replace(/<[^>]+>/g, "").trim();
    return { name: strip(head), sub: strip(rest.join(" ")) };
  }

  const pages = new Map();
  const pageOrder = [];

  for (const script of document.querySelectorAll(
    'script[type="text/atlas-map"], script[type="text/atlas-doc"]',
  )) {
    const id = script.dataset.id;
    if (!id) continue;
    const isDoc = script.type === "text/atlas-doc";
    const title = script.dataset.title || id;
    const group = script.dataset.group || (isDoc ? "Guides" : "Maps");
    const caption = script.dataset.caption || "";
    const raw = script.textContent.trim();

    if (isDoc) {
      pages.set(id, { id, kind: "doc", title, group, caption, raw, children: [] });
      pageOrder.push(id);
      continue;
    }

    const { page } = globalThis.AtlasMap.parseMapScript(script);
    const nodes = page.mermaid?.nodes ?? [];
    const boxCount = nodes.filter((n) => n.kind !== "note").length;
    pages.set(id, {
      id,
      kind: "map",
      title: page.title || title,
      group,
      caption,
      page,
      boxCount,
      children: [],
    });
    pageOrder.push(id);
  }

  // Infer parent → child drill-down relationships from `- Opens: <id>`
  const parentOf = new Map();
  for (const id of pageOrder) {
    const entry = pages.get(id);
    if (entry.kind !== "map") continue;
    for (const section of entry.page.sections) {
      const target = section.items.find((it) => it.key === "Opens")?.value?.trim();
      if (!target || !pages.has(target) || target === id) continue;
      if (!entry.children.includes(target)) entry.children.push(target);
      if (!parentOf.has(target)) {
        parentOf.set(target, { parentId: id, boxId: section.id });
      }
    }
  }

  function trailTo(targetId) {
    const trail = [targetId];
    const seen = new Set([targetId]);
    let cur = targetId;
    while (parentOf.has(cur)) {
      const { parentId } = parentOf.get(cur);
      if (seen.has(parentId)) break;
      seen.add(parentId);
      trail.unshift(parentId);
      cur = parentId;
    }
    return trail;
  }

  // ---- Build cross-map + doc search index ----

  const searchIndex = [];
  for (const id of pageOrder) {
    const entry = pages.get(id);
    if (entry.kind === "doc") {
      searchIndex.push({
        type: "doc",
        pageId: id,
        pageTitle: entry.group,
        boxId: null,
        title: entry.title,
        sub: entry.caption || "Markdown document",
        kind: "doc",
        haystack: `${entry.title} ${entry.group} ${entry.raw}`.toLowerCase(),
      });
      continue;
    }

    const nodes = entry.page.mermaid?.nodes ?? [];
    for (const node of nodes) {
      if (node.kind === "note") continue;
      const { name, sub } = splitLabel(node.label);
      const section = entry.page.sections.find((s) => s.id === node.id);
      const desc = section?.paragraphs.join(" ") ?? "";
      const paths =
        section?.items
          .filter((it) => it.key === "Paths")
          .map((it) => it.value)
          .join(" ") ?? "";
      searchIndex.push({
        type: "box",
        pageId: id,
        pageTitle: entry.title,
        boxId: node.id,
        title: name || node.id,
        sub,
        kind: node.kind,
        haystack:
          `${name} ${sub} ${node.id} ${node.kind} ${entry.title} ${desc} ${paths}`.toLowerCase(),
      });
    }
  }

  // ---- Left navigation rail ----

  function renderRail() {
    if (!railTree) return;
    const roots = pageOrder.filter((id) => !parentOf.has(id));
    const groups = new Map();
    for (const id of roots) {
      const entry = pages.get(id);
      if (!groups.has(entry.group)) groups.set(entry.group, []);
      groups.get(entry.group).push(id);
    }

    const frag = document.createDocumentFragment();
    for (const [groupName, rootIds] of groups) {
      const section = document.createElement("section");
      section.className = "rail-group";
      const label = document.createElement("div");
      label.className = "rail-group-label";
      label.textContent = groupName;
      section.append(label);

      const list = document.createElement("ul");
      list.className = "rail-list";
      for (const rootId of rootIds) list.append(buildRailNode(rootId));
      section.append(list);
      frag.append(section);
    }
    railTree.replaceChildren(frag);
  }

  function buildRailNode(pageId) {
    const entry = pages.get(pageId);
    const li = document.createElement("li");

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "rail-item";
    btn.dataset.pageId = pageId;

    const titleSpan = document.createElement("span");
    titleSpan.className = "rail-item-title";
    titleSpan.textContent = entry.title;

    if (entry.kind === "doc") {
      const badge = document.createElement("span");
      badge.className = "rail-badge-doc";
      badge.textContent = "Doc";
      btn.append(titleSpan, badge);
    } else {
      const countSpan = document.createElement("span");
      countSpan.className = "rail-count";
      countSpan.textContent = String(entry.boxCount);
      countSpan.setAttribute("aria-label", `${entry.boxCount} boxes`);
      btn.append(titleSpan, countSpan);
    }

    btn.addEventListener("click", () => {
      openTrail(trailTo(pageId));
      sidebar.closeMobile();
    });
    li.append(btn);

    if (entry.children.length) {
      const subList = document.createElement("ul");
      subList.className = "rail-children";
      for (const childId of entry.children) subList.append(buildRailNode(childId));
      li.append(subList);
    }
    return li;
  }

  function syncRailActive(currentId) {
    if (!railTree) return;
    for (const btn of railTree.querySelectorAll(".rail-item")) {
      if (btn.dataset.pageId === currentId) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    }
  }

  // ---- Topbar breadcrumbs ----

  function renderTopbarCrumbs(trail) {
    if (!topbarCrumbs) return;
    const frag = document.createDocumentFragment();
    trail.forEach((id, index) => {
      if (index > 0) {
        const sep = document.createElement("span");
        sep.className = "crumb-sep";
        sep.setAttribute("aria-hidden", "true");
        sep.textContent = "›";
        frag.append(sep);
      }
      const label = pages.get(id)?.title || id;
      if (index === trail.length - 1) {
        const current = document.createElement("span");
        current.setAttribute("aria-current", "page");
        current.textContent = label;
        frag.append(current);
      } else {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = label;
        btn.addEventListener("click", () => {
          const box = mapController?.findParentBox(trail[index], trail[index + 1]) ?? null;
          openTrail(trail.slice(0, index + 1), { direction: "up", box });
        });
        frag.append(btn);
      }
    });
    topbarCrumbs.replaceChildren(frag);
  }

  // ---- Read | Map mode & details-panel state ----

  let viewMode = readSaved("canvas-atlas-mode") === "read" ? "read" : "map";
  // Until the reader chooses, a phone starts with the details folded: stacked under the map they
  // would take half the screen.
  const savedPanel = readSaved("canvas-atlas-panel");
  let panelHidden = savedPanel ? savedPanel === "hidden" : matchMedia("(max-width: 719px)").matches;
  let activeTrail = [];

  function syncPanelButton(entry) {
    if (!panelToggleBtn) return;
    const hasPanel = entry?.kind === "map" && viewMode === "map";
    panelToggleBtn.hidden = !hasPanel;
    const label = panelHidden ? "Show details" : "Hide details";
    panelToggleBtn.setAttribute("aria-label", label);
    panelToggleBtn.title = label;
    panelToggleBtn.setAttribute("aria-expanded", String(!panelHidden));
  }

  function setPanelHidden(next) {
    panelHidden = Boolean(next);
    saveSetting("canvas-atlas-panel", panelHidden ? "hidden" : "open");
    mapController?.setPanelOpen(!panelHidden);
    syncPanelButton(pages.get(activeTrail.at(-1)));
  }

  panelToggleBtn?.addEventListener("click", () => setPanelHidden(!panelHidden));

  function syncModeToggle(entry) {
    if (!modeToggle) return;
    const isMap = entry?.kind === "map";
    modeToggle.hidden = !isMap;
    for (const btn of modeToggle.querySelectorAll("button[data-mode]")) {
      btn.setAttribute("aria-pressed", String(btn.dataset.mode === viewMode));
    }
    syncPanelButton(entry);
  }

  function setViewMode(nextMode, selectBoxId = null) {
    if (nextMode !== "read" && nextMode !== "map") return;
    viewMode = nextMode;
    saveSetting("canvas-atlas-mode", viewMode);
    if (viewMode === "read") mapController?.setFullscreen(false);
    if (activeTrail.length) openTrail(activeTrail, undefined, selectBoxId);
  }

  modeToggle?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-mode]");
    if (!btn) return;
    setViewMode(btn.dataset.mode);
  });

  // ---- Read view renderer (Markdown prose) ----

  function wireInternalLinks(container) {
    for (const link of container.querySelectorAll('a[href^="#"]')) {
      link.addEventListener("click", (e) => {
        const raw = link.getAttribute("href").slice(1);
        const [targetId, targetBox] = raw.split("/");
        if (!targetId || !pages.has(targetId)) return;
        e.preventDefault();
        openTrail(trailTo(targetId), undefined, targetBox ? decodeURIComponent(targetBox) : null);
      });
    }
  }

  function renderReadView(entry, targetSectionId = null) {
    if (!readStage || !readProse) return;
    readProse.replaceChildren();

    if (entry.kind === "doc") {
      readProse.innerHTML = parseMarkdown(entry.raw);
      enhanceProse(readProse, { anchors: false });
      wireInternalLinks(readProse);
      readStage.scrollTop = 0;
      return;
    }

    const page = entry.page;
    const nodeById = new Map((page.mermaid?.nodes ?? []).map((n) => [n.id, n]));

    const header = document.createElement("header");
    header.className = "read-header";
    const h1 = document.createElement("h1");
    h1.textContent = entry.title;
    const openMapBtn = document.createElement("button");
    openMapBtn.type = "button";
    openMapBtn.className = "read-action-btn";
    openMapBtn.textContent = "Open interactive map →";
    openMapBtn.addEventListener("click", () => setViewMode("map"));
    header.append(h1, openMapBtn);
    readProse.append(header);

    const introMd = Array.isArray(page.intro)
      ? page.intro.join("\n\n")
      : page.intro || entry.caption;
    if (introMd) {
      const leadWrap = document.createElement("div");
      leadWrap.className = "read-lead";
      leadWrap.innerHTML = parseMarkdown(introMd);
      readProse.append(leadWrap);
    }

    for (const section of page.sections ?? []) {
      const node = nodeById.get(section.id);
      const { name, sub } = node ? splitLabel(node.label) : { name: section.id, sub: "" };

      const secEl = document.createElement("section");
      secEl.className = "read-section";
      secEl.id = `read-sec-${section.id}`;

      const head = document.createElement("div");
      head.className = "read-section-head";

      const titleGroup = document.createElement("div");
      titleGroup.className = "read-section-title";

      const h2 = document.createElement("h2");
      h2.textContent = name || section.id;
      titleGroup.append(h2);

      if (node?.kind) {
        const chip = document.createElement("span");
        chip.className = `chip kind-${node.kind}`;
        chip.textContent = node.kind;
        titleGroup.append(chip);
      }

      if (sub) {
        const subSpan = document.createElement("span");
        subSpan.className = "read-section-sub";
        subSpan.textContent = sub;
        titleGroup.append(subSpan);
      }

      const focusBtn = document.createElement("button");
      focusBtn.type = "button";
      focusBtn.className = "read-focus-btn";
      focusBtn.textContent = "Focus on map";
      focusBtn.addEventListener("click", () => setViewMode("map", section.id));

      head.append(titleGroup, focusBtn);
      secEl.append(head);

      if (section.paragraphs?.length) {
        const body = document.createElement("div");
        body.innerHTML = parseMarkdown(section.paragraphs.join("\n\n"));
        secEl.append(body);
      }

      const pathItems = (section.items ?? []).filter((it) => it.key === "Paths");
      if (pathItems.length) {
        const pathList = document.createElement("ul");
        pathList.className = "read-paths";
        for (const item of pathItems) {
          for (const rawPath of item.value.split(",")) {
            const clean = rawPath.trim().replace(/^`|`$/g, "");
            if (!clean) continue;
            const li = document.createElement("li");
            const code = document.createElement("code");
            code.textContent = clean;
            li.append(code);
            pathList.append(li);
          }
        }
        if (pathList.children.length) secEl.append(pathList);
      }

      const opensTarget = section.items?.find((it) => it.key === "Opens")?.value?.trim();
      if (opensTarget && pages.has(opensTarget)) {
        const actions = document.createElement("div");
        actions.className = "read-actions";
        const drillBtn = document.createElement("button");
        drillBtn.type = "button";
        drillBtn.className = "read-action-btn";
        drillBtn.textContent = `Open ${pages.get(opensTarget).title} →`;
        drillBtn.addEventListener("click", () => openTrail([...activeTrail, opensTarget]));
        actions.append(drillBtn);
        secEl.append(actions);
      }

      readProse.append(secEl);
    }

    enhanceProse(readProse, { anchors: false });
    wireInternalLinks(readProse);

    if (targetSectionId) {
      const targetEl = document.getElementById(`read-sec-${targetSectionId}`);
      if (targetEl) {
        targetEl.scrollIntoView({ block: "start" });
        return;
      }
    }
    readStage.scrollTop = 0;
  }

  // ---- Map host lifecycle ----

  const firstMapId = pageOrder.find((id) => pages.get(id)?.kind === "map") ?? null;
  const mapController = firstMapId
    ? globalThis.AtlasMap.mountMaps(mapWorkspace, pages, firstMapId, {
        lazy: true,
        crumbs: false,
        fullscreenTarget: appShell,
        fullscreenBodyClass: null,
        replace: (hash) => {
          if (hash) setHash(hash);
        },
        env: () => ({
          panelToggle: false,
          panelOpen: !panelHidden,
          showPanel: () => setPanelHidden(false),
        }),
        onOpen(target, opts) {
          if (!pages.has(target)) return true;
          const idx = activeTrail.indexOf(target);
          const next = idx >= 0 ? activeTrail.slice(0, idx + 1) : [...activeTrail, target];
          openTrail(next, opts?.transition);
          return true;
        },
      })
    : null;

  function openTrail(nextTrail, transition, selectBoxId = null) {
    const targetId = nextTrail.at(-1);
    const entry = pages.get(targetId);
    if (!entry) return;

    activeTrail = nextTrail;
    syncRailActive(targetId);
    renderTopbarCrumbs(activeTrail);
    syncModeToggle(entry);
    document.title = `${entry.title} — ${brandName}`;

    const showRead = entry.kind === "doc" || viewMode === "read";

    if (showRead) {
      mapController?.setFullscreen(false);
      mapController?.unmountMap();
      mapWorkspace.hidden = true;
      readStage.hidden = false;
      renderReadView(entry, selectBoxId);
      setHash(selectBoxId ? `#${targetId}/${encodeURIComponent(selectBoxId)}` : `#${targetId}`);
      return;
    }

    readStage.hidden = true;
    mapWorkspace.hidden = false;
    mapController?.openTrail(activeTrail, transition, selectBoxId);
    setHash(selectBoxId ? `#${targetId}/${encodeURIComponent(selectBoxId)}` : `#${targetId}`);
  }

  // ---- Command palette & shortcuts ----

  const palette = createPalette({
    trigger: document.getElementById("searchTrigger"),
    kbd: document.getElementById("searchKbd"),
    backdrop: document.getElementById("cmdBackdrop"),
    input: document.getElementById("cmdInput"),
    results: document.getElementById("cmdResults"),
    emptyMessage: (q) => `No results match "${q}"`,
    getMatches: (terms) =>
      terms.length
        ? searchIndex.filter((item) => terms.every((t) => item.haystack.includes(t)))
        : searchIndex,
    renderItem: (btn, item) => {
      const main = document.createElement("span");
      main.className = "cmd-item-main";

      const titleRow = document.createElement("span");
      titleRow.className = "cmd-item-title-row";

      const title = document.createElement("span");
      title.className = "cmd-item-title";
      title.textContent = item.title;

      const chip = document.createElement("span");
      chip.className = `chip kind-${item.kind}`;
      chip.textContent = item.kind;

      titleRow.append(title, chip);
      main.append(titleRow);

      if (item.sub) {
        const sub = document.createElement("span");
        sub.className = "cmd-item-sub";
        sub.textContent = item.sub;
        main.append(sub);
      }

      const mapBadge = document.createElement("span");
      mapBadge.className = "cmd-item-map";
      mapBadge.textContent = item.pageTitle;

      btn.append(main, mapBadge);
    },
    onSelect: (item) => {
      if (item.type === "doc") {
        openTrail(trailTo(item.pageId));
        return;
      }
      if (viewMode === "read") {
        viewMode = "map";
        saveSetting("canvas-atlas-mode", "map");
      }
      if (activeTrail.at(-1) === item.pageId && mapController?.currentId === item.pageId) {
        setPanelHidden(false);
        mapController.select(item.boxId);
        setHash(`#${item.pageId}/${encodeURIComponent(item.boxId)}`);
      } else {
        openTrail(trailTo(item.pageId), undefined, item.boxId);
      }
    },
  });

  bindShellShortcuts({ sidebar, palette });

  // ---- Boot from URL hash or first root page ----

  renderRail();

  function openFromHash() {
    const rawHash = location.hash.replace(/^#/, "");
    const [hashPage, hashBox] = rawHash.split("/");
    const targetId = hashPage && pages.has(hashPage) ? hashPage : pageOrder[0];
    if (targetId) {
      openTrail(trailTo(targetId), undefined, hashBox ? decodeURIComponent(hashBox) : null);
    }
  }

  window.addEventListener("hashchange", openFromHash);
  openFromHash();
})();
