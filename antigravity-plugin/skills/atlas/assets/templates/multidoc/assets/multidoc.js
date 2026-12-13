/* Multi-Document Handbook glue: grouped doc tree, doc switching, Prev/Next pager, and doc search.
 * Shared runtimes loaded before this file:
 *   assets/atlas-map.js       (AtlasMap)   — parseMapScripts, mountMaps
 *   assets/explainer-base.js  (AtlasBase)  — initTheme, setHash, slugify, watchWideMaps, mountMapFrames
 *   assets/explainer-docs.js  (AtlasDocs)  — parseMarkdown, stripMarkdown, enhanceProse, createToc
 *   assets/explainer-shell.js (AtlasShell) — createSidebar, createPalette, bindShellShortcuts */
(() => {
  const { initTheme, setHash, slugify, watchWideMaps, mountMapFrames } = globalThis.AtlasBase;
  const { parseMarkdown, stripMarkdown, enhanceProse, createToc } = globalThis.AtlasDocs;
  const { createSidebar, createPalette, bindShellShortcuts } = globalThis.AtlasShell;

  const railTree = document.getElementById("railTree");
  const topbarCrumbs = document.getElementById("topbarCrumbs");
  const docStage = document.getElementById("docStage");
  const docContent = document.getElementById("docContent");
  const docPager = document.getElementById("docPager");

  const brandName = document.querySelector(".brand-name")?.textContent?.trim() || "Handbook";

  const ICON_PREV = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`;
  const ICON_NEXT = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`;

  initTheme(document.getElementById("themeBtn"), "atlas-multidoc-theme");

  const sidebar = createSidebar({
    appShell: document.getElementById("appShell"),
    toggleBtn: document.getElementById("railToggleBtn"),
    backdrop: document.getElementById("railBackdrop"),
  });

  // ---- Parse <script type="text/atlas-doc"> and <script type="text/atlas-map"> ----

  const docs = new Map();
  const docOrder = [];

  for (const script of document.querySelectorAll('script[type="text/atlas-doc"]')) {
    const id = script.dataset.id;
    if (!id) continue;
    const title = script.dataset.title || id;
    const group = script.dataset.group || "Docs";
    const raw = script.textContent.trim();
    const plain = stripMarkdown(raw);

    const headings = [];
    const seen = new Set();
    for (const line of raw.split("\n")) {
      const m = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
      if (!m) continue;
      const text = stripMarkdown(m[2]);
      if (!text) continue;
      headings.push({ level: m[1].length, text, slug: slugify(text, seen) });
    }

    docs.set(id, { id, title, group, raw, plain, headings });
    docOrder.push(id);
  }

  const mapPages = globalThis.AtlasMap?.parseMapScripts
    ? globalThis.AtlasMap.parseMapScripts()
    : new Map();

  watchWideMaps(docContent);

  // ---- Build full-text search index (docs + headings) ----

  const searchIndex = [];
  for (const id of docOrder) {
    const doc = docs.get(id);
    searchIndex.push({
      type: "doc",
      docId: doc.id,
      slug: null,
      title: doc.title,
      group: doc.group,
      body: doc.plain,
      haystack: `${doc.title} ${doc.group} ${doc.plain}`.toLowerCase(),
    });
    for (const h of doc.headings) {
      searchIndex.push({
        type: "heading",
        docId: doc.id,
        slug: h.slug,
        title: h.text,
        group: `${doc.group} › ${doc.title}`,
        body: "",
        haystack: `${h.text} ${doc.title} ${doc.group}`.toLowerCase(),
      });
    }
  }

  function makeSnippet(text, terms) {
    if (!text) return "";
    if (!terms.length) return text.slice(0, 110) + (text.length > 110 ? "…" : "");
    const lower = text.toLowerCase();
    let pos = -1;
    for (const term of terms) {
      const idx = lower.indexOf(term);
      if (idx >= 0 && (pos < 0 || idx < pos)) pos = idx;
    }
    if (pos < 0) return text.slice(0, 110) + (text.length > 110 ? "…" : "");
    const start = Math.max(0, pos - 36);
    const end = Math.min(text.length, start + 116);
    return `${start > 0 ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
  }

  // ---- Left navigation rail ----

  function renderRail() {
    if (!railTree) return;
    const groups = new Map();
    for (const id of docOrder) {
      const doc = docs.get(id);
      if (!groups.has(doc.group)) groups.set(doc.group, []);
      groups.get(doc.group).push(doc);
    }

    const frag = document.createDocumentFragment();
    for (const [groupName, items] of groups) {
      const section = document.createElement("section");
      section.className = "rail-group";

      const label = document.createElement("div");
      label.className = "rail-group-label";
      label.textContent = groupName;
      section.append(label);

      const list = document.createElement("ul");
      list.className = "rail-list";
      for (const doc of items) {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rail-item";
        btn.dataset.docId = doc.id;

        const titleSpan = document.createElement("span");
        titleSpan.className = "rail-item-title";
        titleSpan.textContent = doc.title;
        btn.append(titleSpan);

        btn.addEventListener("click", () => {
          openDoc(doc.id);
          sidebar.closeMobile();
        });
        li.append(btn);
        list.append(li);
      }
      section.append(list);
      frag.append(section);
    }
    railTree.replaceChildren(frag);
  }

  function syncRailActive(currentId) {
    if (!railTree) return;
    for (const btn of railTree.querySelectorAll(".rail-item")) {
      if (btn.dataset.docId === currentId) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    }
  }

  // ---- Active document rendering, ToC, maps & Prev/Next pager ----

  let mountedMaps = [];
  let activeDocId = null;

  function disposeMountedMaps() {
    for (const ctrl of mountedMaps) ctrl.dispose();
    mountedMaps = [];
  }

  const toc = createToc({
    rail: document.getElementById("tocRail"),
    nav: document.getElementById("tocNav"),
    scrollContainer: docStage,
  });

  function renderTopbarCrumbs(doc) {
    if (!topbarCrumbs) return;
    const frag = document.createDocumentFragment();
    const groupSpan = document.createElement("span");
    groupSpan.className = "crumb-group";
    groupSpan.textContent = doc.group;

    const sep = document.createElement("span");
    sep.className = "crumb-sep";
    sep.setAttribute("aria-hidden", "true");
    sep.textContent = "›";

    const current = document.createElement("span");
    current.setAttribute("aria-current", "page");
    current.textContent = doc.title;

    frag.append(groupSpan, sep, current);
    topbarCrumbs.replaceChildren(frag);
  }

  function wireInternalLinks(root, docId) {
    for (const link of root.querySelectorAll('a[href^="#"]')) {
      link.addEventListener("click", (e) => {
        const raw = link.getAttribute("href").slice(1);
        if (!raw) return;
        const [first, second] = raw.split("/");
        if (docs.has(first)) {
          e.preventDefault();
          openDoc(first, second ? decodeURIComponent(second) : null);
          return;
        }
        const targetEl = document.getElementById(decodeURIComponent(first));
        if (targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
          setHash(`#${docId}/${encodeURIComponent(first)}`);
        }
      });
    }
  }

  function renderPager(docId) {
    if (!docPager) return;
    const idx = docOrder.indexOf(docId);
    const prev = idx > 0 ? docs.get(docOrder[idx - 1]) : null;
    const next = idx >= 0 && idx < docOrder.length - 1 ? docs.get(docOrder[idx + 1]) : null;

    if (!prev && !next) {
      docPager.hidden = true;
      docPager.replaceChildren();
      return;
    }

    docPager.hidden = false;
    const frag = document.createDocumentFragment();

    if (prev) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pager-card is-prev";
      btn.innerHTML = `<span class="pager-dir">${ICON_PREV}Previous</span><span class="pager-title"></span>`;
      btn.querySelector(".pager-title").textContent = prev.title;
      btn.addEventListener("click", () => openDoc(prev.id));
      frag.append(btn);
    }

    if (next) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pager-card is-next";
      btn.innerHTML = `<span class="pager-dir">Next${ICON_NEXT}</span><span class="pager-title"></span>`;
      btn.querySelector(".pager-title").textContent = next.title;
      btn.addEventListener("click", () => openDoc(next.id));
      frag.append(btn);
    }

    docPager.replaceChildren(frag);
  }

  function openDoc(docId, headingSlug = null) {
    const doc = docs.get(docId);
    if (!doc || !docContent) return;

    const sameDoc = activeDocId === docId;
    activeDocId = docId;

    if (!sameDoc) {
      disposeMountedMaps();
      syncRailActive(docId);
      renderTopbarCrumbs(doc);
      document.title = `${doc.title} — ${brandName}`;
      docContent.innerHTML = parseMarkdown(doc.raw);
      const headings = enhanceProse(docContent, {
        headingHref: (id) => `#${docId}/${id}`,
      });
      wireInternalLinks(docContent, docId);
      toc.update(headings, {
        hrefFor: (h) => `#${docId}/${h.id}`,
        onSelect: (h, e) => {
          e.preventDefault();
          h.el.scrollIntoView({ behavior: "smooth", block: "start" });
          setHash(`#${docId}/${h.id}`);
        },
      });
      mountedMaps = mountMapFrames(docContent, mapPages);
      renderPager(docId);
    }

    if (headingSlug) {
      const targetEl = document.getElementById(headingSlug);
      if (targetEl) targetEl.scrollIntoView({ block: "start" });
      setHash(`#${docId}/${encodeURIComponent(headingSlug)}`);
    } else {
      if (docStage) docStage.scrollTop = 0;
      setHash(`#${docId}`);
    }
  }

  // ---- Command palette & shortcuts ----

  const palette = createPalette({
    trigger: document.getElementById("searchTrigger"),
    kbd: document.getElementById("searchKbd"),
    backdrop: document.getElementById("cmdBackdrop"),
    input: document.getElementById("cmdInput"),
    results: document.getElementById("cmdResults"),
    emptyMessage: (q) => `No docs match "${q}"`,
    getMatches: (terms) =>
      terms.length
        ? searchIndex.filter((item) => terms.every((t) => item.haystack.includes(t)))
        : searchIndex.filter((item) => item.type === "doc"),
    renderItem: (btn, item, terms) => {
      const main = document.createElement("span");
      main.className = "cmd-item-main";

      const titleRow = document.createElement("span");
      titleRow.className = "cmd-item-title-row";

      const title = document.createElement("span");
      title.className = "cmd-item-title";
      title.textContent = item.title;

      const kind = document.createElement("span");
      kind.className = "cmd-item-kind";
      kind.textContent = item.type === "heading" ? "Section" : "Doc";

      titleRow.append(title, kind);
      main.append(titleRow);

      const snippet = item.type === "doc" ? makeSnippet(item.body, terms) : "";
      if (snippet) {
        const sub = document.createElement("span");
        sub.className = "cmd-item-sub";
        sub.textContent = snippet;
        main.append(sub);
      }

      const groupBadge = document.createElement("span");
      groupBadge.className = "cmd-item-group";
      groupBadge.textContent = item.group;

      btn.append(main, groupBadge);
    },
    onSelect: (item) => openDoc(item.docId, item.slug),
  });

  bindShellShortcuts({
    sidebar,
    palette,
    canCloseMobileRail: () => !mountedMaps.some((m) => m.isFullscreen),
  });

  // ---- Hash routing & boot ----

  function openFromHash() {
    const raw = location.hash.replace(/^#/, "");
    const [docId, slug] = raw.split("/");
    if (docId && docs.has(docId)) {
      openDoc(docId, slug ? decodeURIComponent(slug) : null);
      return;
    }
    if (docOrder.length) openDoc(docOrder[0]);
  }

  window.addEventListener("hashchange", openFromHash);

  renderRail();
  openFromHash();
})();
