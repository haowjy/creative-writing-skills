/* Editorial Walkthrough glue: theme toggle, React Flow map hosts, and optional stepper.
 * Shared runtimes loaded before this file:
 *   assets/atlas-map.js       (AtlasMap)   — parseMapScripts, mountMaps
 *   assets/explainer-base.js  (AtlasBase)  — initTheme, mountMapFrame
 *   assets/explainer-media.js (AtlasMedia) — parseMapRef, createJumpButton, createStepper */
(() => {
  const { initTheme, mountMapFrame } = globalThis.AtlasBase;
  const { parseMapRef, createJumpButton, createStepper } = globalThis.AtlasMedia;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  initTheme(document.getElementById("themeBtn"), "atlas-editorial-theme");

  const mapPages = globalThis.AtlasMap.parseMapScripts();
  const mapHosts = [...document.querySelectorAll(".map-frame[data-map]")]
    .map((frame) => {
      const ctrl = mountMapFrame(frame, mapPages);
      return ctrl ? { frame, ctrl } : null;
    })
    .filter(Boolean);

  function goToNode(ref) {
    const link = parseMapRef(ref);
    if (!link) return;
    for (const { frame, ctrl } of mapHosts) {
      if (ctrl.owns(link.group)) {
        ctrl.open(link.group, { selectBoxId: link.node });
        frame.scrollIntoView({
          behavior: reduceMotion.matches ? "instant" : "smooth",
          block: "center",
        });
        return;
      }
    }
  }

  const jumpButton = (ref) => createJumpButton(ref, { mapPages, onJump: goToNode });

  createStepper({
    root: document.getElementById("stepper"),
    body: document.getElementById("stepBody"),
    count: document.getElementById("stepCount"),
    dots: document.getElementById("stepDots"),
    prevBtn: document.getElementById("stepPrev"),
    nextBtn: document.getElementById("stepNext"),
    steps: globalThis.EXPLAINER_STEPS || [],
    screens: globalThis.EXPLAINER_SCREENS || {},
    jumpButton,
    multiMedia: "stack",
    headingTag: "h3",
    jumpPlacement: "footer",
    countFormat: (i, n) => `Step ${i + 1} of ${n}`,
    isActive: () => !mapHosts.some(({ ctrl }) => ctrl.isFullscreen),
  });
})();
