/* Split-Stage Scrollytelling Walkthrough glue: scroll-driven stage sync, map/shot switching.
 * Shared runtimes loaded before this file:
 *   assets/atlas-map.js       (AtlasMap)   — parseMapScripts, mountMaps, createFullscreen
 *   assets/explainer-base.js  (AtlasBase)  — initTheme
 *   assets/explainer-media.js (AtlasMedia) — clamp, calloutFigure */
(() => {
  const { initTheme } = globalThis.AtlasBase;
  const { clamp, calloutFigure } = globalThis.AtlasMedia;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileQuery = window.matchMedia("(max-width: 959px)");

  const ICONS = {
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><path d="M10 6.5h4M17.5 10v4"/></svg>',
    shot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
  };

  initTheme(document.getElementById("themeBtn"), "atlas-scrolly-theme");

  const mapPages = globalThis.AtlasMap.parseMapScripts();

  const steps = [...document.querySelectorAll(".step-card")];
  const stepCounter = document.getElementById("stepCounter");
  const prevStepBtn = document.getElementById("prevStepBtn");
  const nextStepBtn = document.getElementById("nextStepBtn");
  const shotFullscreenBtn = document.getElementById("shotFullscreenBtn");
  const shotZoomBtn = document.getElementById("shotZoomBtn");
  const stageShotTools = document.getElementById("stageShotTools");
  const scrollProgress = document.getElementById("scrollProgress");

  const stageColumn = document.getElementById("stageColumn");
  const stageFrame = document.getElementById("stageFrame");
  const stageKindIcon = document.getElementById("stageKindIcon");
  const stageTitle = document.getElementById("stageTitle");
  const stageFocusPill = document.getElementById("stageFocusPill");
  const stageMapLayer = document.getElementById("stageMapLayer");
  const stageMapWorkspace = document.getElementById("stageMapWorkspace");
  const stageShotLayer = document.getElementById("stageShotLayer");
  const stageShotContent = document.getElementById("stageShotContent");

  let activeIndex = -1;
  let currentShotId = null;
  let currentShotFig = null;

  // ---- Fullscreen management (shared across map & screenshot stages) ----
  const stageFullscreen = globalThis.AtlasMap.createFullscreen({
    target: stageFrame,
    bodyClass: "has-fullscreen-stage",
    onChange(next) {
      const label = next ? "Exit full screen" : "Full screen stage";
      const title = next ? "Exit full screen (Esc)" : "Full screen stage";
      if (shotFullscreenBtn) {
        shotFullscreenBtn.setAttribute("aria-pressed", String(next));
        shotFullscreenBtn.setAttribute("aria-label", label);
        shotFullscreenBtn.title = title;
      }
    },
  });

  shotFullscreenBtn?.addEventListener("click", () => stageFullscreen.toggle());

  // ---- Interactive React Flow map stage ----
  const rootMapId = mapPages.has("system") ? "system" : mapPages.keys().next().value;
  const mapController = rootMapId
    ? globalThis.AtlasMap.mountMaps(stageMapWorkspace, mapPages, rootMapId, {
        lazy: true,
        fullscreen: stageFullscreen,
        panelOpen: false,
        onNavigate(trail) {
          const id = trail.at(-1);
          if (id) stageTitle.textContent = mapPages.get(id)?.title || id;
        },
      })
    : null;

  function showMapStage(layerId, nodeId, focusLabel) {
    const entry = mapPages.get(layerId);
    if (!entry || !mapController) return;

    stageKindIcon.innerHTML = ICONS.map;
    stageTitle.textContent = entry.title;
    stageFocusPill.textContent = focusLabel || "";
    stageShotTools.hidden = true;

    stageMapLayer.classList.add("is-active");
    stageMapLayer.removeAttribute("aria-hidden");
    stageShotLayer.classList.remove("is-active");
    stageShotLayer.setAttribute("aria-hidden", "true");

    mapController.open(layerId, { selectBoxId: nodeId || null });
  }

  // ---- Annotated screenshot stage ----
  shotZoomBtn?.addEventListener("click", () => currentShotFig?.toggleZoom());

  function showShotStage(shotId, regionId, focusLabel) {
    const shot = globalThis.EXPLAINER_SCREENS?.[shotId];
    if (!shot) return;

    stageKindIcon.innerHTML = ICONS.shot;
    stageTitle.textContent = shot.title;
    stageFocusPill.textContent = focusLabel || "";
    stageShotTools.hidden = false;

    stageShotLayer.classList.add("is-active");
    stageShotLayer.removeAttribute("aria-hidden");
    stageMapLayer.classList.remove("is-active");
    stageMapLayer.setAttribute("aria-hidden", "true");

    if (currentShotId === shotId && currentShotFig) {
      currentShotFig.resetZoom();
      currentShotFig.setLit(regionId || null);
    } else {
      currentShotId = shotId;
      currentShotFig = calloutFigure(shot, {
        initialRegionId: regionId || shot.regions?.[0]?.id || null,
        showZoomButton: false,
        onStateChange({ chosen, zoomed, canZoom }) {
          if (!shotZoomBtn) return;
          shotZoomBtn.hidden = !(chosen && canZoom);
          shotZoomBtn.setAttribute("aria-pressed", String(zoomed));
          const label = zoomed ? "Reset zoom" : "Zoom to callout";
          shotZoomBtn.setAttribute("aria-label", label);
          shotZoomBtn.title = label;
        },
      });
      stageShotContent.replaceChildren(currentShotFig);
    }
  }

  // ---- Step activation & scroll synchronization ----
  let scrollLockUntil = 0;

  function scrollToStep(card) {
    scrollLockUntil = performance.now() + 750;
    const topbarH = 48;
    const mobileStageH =
      mobileQuery.matches && stageColumn ? stageColumn.getBoundingClientRect().height : 0;
    const offset = topbarH + mobileStageH + 16;
    const y = card.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({
      top: Math.max(0, y),
      behavior: reduceMotion.matches ? "instant" : "smooth",
    });
  }

  function activateStep(index, { scroll = false } = {}) {
    const next = clamp(index, 0, steps.length - 1);
    const card = steps[next];
    if (!card) return;

    if (scroll) scrollToStep(card);
    if (next === activeIndex) return;

    activeIndex = next;
    steps.forEach((el, i) => {
      const isCurrent = i === activeIndex;
      el.classList.toggle("is-active", isCurrent);
      if (isCurrent) el.setAttribute("aria-current", "step");
      else el.removeAttribute("aria-current");
    });

    if (stepCounter) stepCounter.textContent = `${activeIndex + 1} / ${steps.length}`;
    if (prevStepBtn) prevStepBtn.disabled = activeIndex === 0;
    if (nextStepBtn) nextStepBtn.disabled = activeIndex === steps.length - 1;

    const focusLabel = card.dataset.focusLabel || "";
    if (card.dataset.map) {
      showMapStage(card.dataset.map, card.dataset.node || null, focusLabel);
    } else if (card.dataset.shot) {
      showShotStage(card.dataset.shot, card.dataset.region || null, focusLabel);
    }
  }

  steps.forEach((card, i) => {
    card.addEventListener("click", () => activateStep(i, { scroll: true }));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activateStep(i, { scroll: true });
      }
    });
  });

  prevStepBtn?.addEventListener("click", () => activateStep(activeIndex - 1, { scroll: true }));
  nextStepBtn?.addEventListener("click", () => activateStep(activeIndex + 1, { scroll: true }));

  document.addEventListener("keydown", (e) => {
    if (stageFullscreen.active) return;
    if (e.target.closest("input, textarea, select, .react-flow")) return;
    if (e.key === "ArrowDown" || e.key === "j") {
      if (activeIndex < steps.length - 1) {
        e.preventDefault();
        activateStep(activeIndex + 1, { scroll: true });
      }
    } else if (e.key === "ArrowUp" || e.key === "k") {
      if (activeIndex > 0) {
        e.preventDefault();
        activateStep(activeIndex - 1, { scroll: true });
      }
    }
  });

  // ---- IntersectionObserver for scroll-driven stage updates ----
  let observer = null;

  function setupObserver() {
    observer?.disconnect();
    const topMargin = mobileQuery.matches ? "-36%" : "-18%";
    const bottomMargin = mobileQuery.matches ? "-44%" : "-56%";

    observer = new IntersectionObserver(
      (entries) => {
        if (performance.now() < scrollLockUntil) return;
        const intersecting = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (!intersecting.length) return;
        const idx = steps.indexOf(intersecting[0].target);
        if (idx >= 0) activateStep(idx, { scroll: false });
      },
      { rootMargin: `${topMargin} 0px ${bottomMargin} 0px`, threshold: 0 },
    );

    steps.forEach((card) => {
      observer.observe(card);
    });
  }

  setupObserver();
  mobileQuery.addEventListener("change", setupObserver);

  // ---- Hairline scroll progress bar ----
  let progressRaf = 0;
  function updateProgress() {
    progressRaf = 0;
    if (!scrollProgress) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = clamp(window.scrollY / maxScroll, 0, 1);
    scrollProgress.style.transform = `scaleX(${ratio})`;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!progressRaf) progressRaf = requestAnimationFrame(updateProgress);
    },
    { passive: true },
  );
  window.addEventListener("resize", updateProgress, { passive: true });

  activateStep(0, { scroll: false });
  updateProgress();
})();
