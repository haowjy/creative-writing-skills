/* Tabbed Product Walkthrough + Evidence Gallery glue: view tabs, map hosts, stepper, and lightbox.
 * Shared runtimes loaded before this file:
 *   assets/atlas-map.js       (AtlasMap)   — parseMapScripts, mountMaps
 *   assets/explainer-base.js  (AtlasBase)  — initTheme, setHash, mountMapFrame
 *   assets/explainer-media.js (AtlasMedia) — esc, parseMapRef, createJumpButton, calloutFigure, videoFigure, dropVideos, pauseVideos, isInteractiveTarget, createStepper */
(() => {
  const { initTheme, setHash, mountMapFrame } = globalThis.AtlasBase;
  const {
    esc,
    parseMapRef,
    createJumpButton,
    calloutFigure,
    videoFigure,
    dropVideos,
    pauseVideos,
    isInteractiveTarget,
    createStepper,
  } = globalThis.AtlasMedia;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const ICON = {
    mapPin: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`,
    arrowUpRight: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>`,
    play: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
  };

  initTheme(document.getElementById("themeBtn"), "atlas-tabbed-theme");

  // ---- React Flow map registry & hosts ----
  const mapPages = globalThis.AtlasMap.parseMapScripts();
  const mapHosts = [...document.querySelectorAll(".map-frame[data-map]")]
    .map((frame) => {
      const ctrl = mountMapFrame(frame, mapPages, { lazy: true });
      return ctrl ? { frame, ctrl } : null;
    })
    .filter(Boolean);

  // ---- View Tabs ----
  const tabBtns = [...document.querySelectorAll(".view-tab")];
  const tabPanels = new Map(
    tabBtns.map((btn) => [
      btn.dataset.view,
      document.getElementById(btn.getAttribute("aria-controls")),
    ]),
  );
  let activeView = "overview";

  function setView(view, opts = {}) {
    if (!tabPanels.has(view)) view = "overview";
    const prevPanel = tabPanels.get(activeView);
    if (prevPanel && activeView !== view) pauseVideos(prevPanel);

    activeView = view;
    tabBtns.forEach((btn) => {
      const selected = btn.dataset.view === view;
      btn.setAttribute("aria-selected", String(selected));
      btn.tabIndex = selected ? 0 : -1;
    });
    tabPanels.forEach((panel, id) => {
      if (panel) panel.hidden = id !== view;
    });

    if (view === "overview") {
      mapHosts.forEach(({ ctrl }) => {
        ctrl.ensureMounted();
      });
    }
    if (!opts.skipHash) setHash(`#${view}`);
    if (!opts.skipScroll) window.scrollTo({ top: 0, behavior: "instant" });
  }

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => setView(btn.dataset.view));
    btn.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const next = (idx + (e.key === "ArrowRight" ? 1 : -1) + tabBtns.length) % tabBtns.length;
      tabBtns[next].focus();
      setView(tabBtns[next].dataset.view);
    });
  });

  document.querySelectorAll("[data-jump-view]").forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.jumpView));
  });

  function goToNode(ref) {
    const link = parseMapRef(ref);
    if (!link) return;
    setView("overview", { skipScroll: true });
    for (const { frame, ctrl } of mapHosts) {
      if (ctrl.owns(link.group)) {
        ctrl.open(link.group, { selectBoxId: link.node });
        requestAnimationFrame(() => {
          frame.scrollIntoView({
            behavior: reduceMotion.matches ? "instant" : "smooth",
            block: "center",
          });
        });
        return;
      }
    }
  }

  const jumpButton = (ref) =>
    createJumpButton(ref, {
      mapPages,
      onJump: goToNode,
      className: "jump-btn",
      formatContent: (label) => `${ICON.mapPin}<span>${esc(label)}</span>${ICON.arrowUpRight}`,
      titleFor: (label) => `Open "${label}" in Overview map`,
    });

  // ---- Walkthrough Stepper ----
  const STEPS = globalThis.EXPLAINER_STEPS || [];
  const SCREENS = globalThis.EXPLAINER_SCREENS || {};
  const walkthroughCount = document.getElementById("walkthroughCount");
  if (walkthroughCount) walkthroughCount.textContent = String(STEPS.length);

  createStepper({
    root: document.getElementById("stepper"),
    body: document.getElementById("stepBody"),
    count: document.getElementById("stepCount"),
    dots: document.getElementById("stepDots"),
    prevBtn: document.getElementById("stepPrev"),
    nextBtn: document.getElementById("stepNext"),
    steps: STEPS,
    screens: SCREENS,
    jumpButton,
    multiMedia: "tabs",
    headingTag: "h2",
    jumpPlacement: "header",
    isActive: () =>
      activeView === "walkthrough" &&
      !isLightboxOpen() &&
      !mapHosts.some(({ ctrl }) => ctrl.isFullscreen),
  });

  // ---- Evidence Gallery & Modal Lightbox ----
  const EVIDENCE = globalThis.EXPLAINER_EVIDENCE || [];
  const evidenceCount = document.getElementById("evidenceCount");
  if (evidenceCount) evidenceCount.textContent = String(EVIDENCE.length);

  const filtersHost = document.getElementById("evidenceFilters");
  const gridHost = document.getElementById("evidenceGrid");
  const emptyHost = document.getElementById("evidenceEmpty");
  const resetBtn = document.getElementById("evidenceReset");

  const lightbox = document.getElementById("lightbox");
  const lightboxTag = document.getElementById("lightboxTag");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxCount = document.getElementById("lightboxCount");
  const lightboxBody = document.getElementById("lightboxBody");
  const lightboxSummary = document.getElementById("lightboxSummary");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const lightboxClose = document.getElementById("lightboxClose");

  let activeFilter = "all";
  let filteredEvidence = EVIDENCE;
  let lightboxIndex = -1;
  let lightboxReturnFocus = null;

  const isLightboxOpen = () => Boolean(lightbox && !lightbox.hidden);

  function openLightbox(index, trigger) {
    if (!lightbox || index < 0 || index >= filteredEvidence.length) return;
    if (!isLightboxOpen()) lightboxReturnFocus = trigger || document.activeElement;
    lightboxIndex = index;
    const item = filteredEvidence[index];
    dropVideos(lightboxBody);

    lightboxTag.textContent = item.tag;
    lightboxTitle.textContent = item.title;
    lightboxCount.textContent = `${index + 1} / ${filteredEvidence.length}`;
    lightboxSummary.textContent = item.summary || "";
    lightboxPrev.disabled = index === 0;
    lightboxNext.disabled = index === filteredEvidence.length - 1;

    if (item.video) {
      lightboxBody.replaceChildren(videoFigure(item.video));
    } else if (item.shot && SCREENS[item.shot]) {
      lightboxBody.replaceChildren(calloutFigure(SCREENS[item.shot], { jumpButton }));
    } else if (item.src) {
      const img = document.createElement("img");
      img.className = "lightbox-img";
      img.src = item.src;
      img.alt = item.title;
      lightboxBody.replaceChildren(img);
    }

    lightbox.hidden = false;
    document.body.classList.add("has-lightbox");
    lightboxClose.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!isLightboxOpen()) return;
    dropVideos(lightboxBody);
    lightboxBody.replaceChildren();
    lightbox.hidden = true;
    document.body.classList.remove("has-lightbox");
    lightboxIndex = -1;
    if (lightboxReturnFocus && typeof lightboxReturnFocus.focus === "function") {
      lightboxReturnFocus.focus({ preventScroll: true });
      lightboxReturnFocus = null;
    }
  }

  lightbox?.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) closeLightbox();
  });
  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxPrev?.addEventListener("click", () => openLightbox(lightboxIndex - 1));
  lightboxNext?.addEventListener("click", () => openLightbox(lightboxIndex + 1));

  function renderEvidence() {
    if (!gridHost) return;
    filteredEvidence =
      activeFilter === "all" ? EVIDENCE : EVIDENCE.filter((it) => it.cat === activeFilter);
    if (emptyHost) emptyHost.hidden = filteredEvidence.length > 0;
    gridHost.hidden = filteredEvidence.length === 0;

    gridHost.replaceChildren(
      ...filteredEvidence.map((item, idx) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "ev-card";
        card.dataset.id = item.id;
        card.innerHTML = `
          <div class="ev-thumb">
            <img src="${esc(item.thumb)}" alt="" loading="lazy" />
            ${item.video ? `<span class="ev-play" aria-hidden="true">${ICON.play}</span>` : ""}
            ${item.shot && SCREENS[item.shot]?.regions?.length ? `<span class="ev-markers">${SCREENS[item.shot].regions.length} callouts</span>` : ""}
          </div>
          <div class="ev-body">
            <span class="ev-tag" data-cat="${esc(item.cat)}">${esc(item.tag)}</span>
            <h3 class="ev-title">${esc(item.title)}</h3>
            <p class="ev-summary">${esc(item.summary)}</p>
          </div>
        `;
        card.addEventListener("click", () => openLightbox(idx, card));
        return card;
      }),
    );
  }

  if (filtersHost && EVIDENCE.length) {
    const categories = [];
    const seen = new Set();
    for (const it of EVIDENCE) {
      if (!seen.has(it.cat)) {
        seen.add(it.cat);
        categories.push({
          id: it.cat,
          label: it.tag,
          count: EVIDENCE.filter((e) => e.cat === it.cat).length,
        });
      }
    }
    const pills = [{ id: "all", label: "All", count: EVIDENCE.length }, ...categories];
    filtersHost.innerHTML = pills
      .map(
        (p) =>
          `<button type="button" class="filter-pill" data-cat="${esc(p.id)}" aria-pressed="${p.id === "all"}">` +
          `<span>${esc(p.label)}</span><span class="pill-count">${p.count}</span></button>`,
      )
      .join("");

    filtersHost.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-pill");
      if (!btn) return;
      activeFilter = btn.dataset.cat;
      filtersHost.querySelectorAll(".filter-pill").forEach((p) => {
        p.setAttribute("aria-pressed", String(p.dataset.cat === activeFilter));
      });
      renderEvidence();
    });
    resetBtn?.addEventListener("click", () => {
      activeFilter = "all";
      filtersHost.querySelectorAll(".filter-pill").forEach((p) => {
        p.setAttribute("aria-pressed", String(p.dataset.cat === "all"));
      });
      renderEvidence();
    });
    renderEvidence();
  }

  // ---- Lightbox keyboard shortcuts ----
  document.addEventListener("keydown", (e) => {
    if (!isLightboxOpen()) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeLightbox();
      return;
    }
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || isInteractiveTarget(e.target)) {
      return;
    }
    if (e.key === "ArrowLeft" && lightboxIndex > 0) {
      e.preventDefault();
      openLightbox(lightboxIndex - 1);
    } else if (e.key === "ArrowRight" && lightboxIndex < filteredEvidence.length - 1) {
      e.preventDefault();
      openLightbox(lightboxIndex + 1);
    }
  });

  // ---- Initial view from hash ----
  const initialHash = location.hash.replace(/^#/, "");
  setView(tabPanels.has(initialHash) ? initialHash : "overview", {
    skipHash: true,
    skipScroll: true,
  });
})();
