/* Shared app shell runtime: collapsible left sidebar (desktop + mobile drawer),
 * ⌘K / / command palette with keyboard navigation, and global shell shortcuts.
 * Requires explainer-base.js (AtlasBase). Exposes globalThis.AtlasShell. */
(() => {
  function createSidebar({
    appShell,
    toggleBtn,
    backdrop,
    mobileQuery = "(max-width: 900px)",
  } = {}) {
    const mq = window.matchMedia(mobileQuery);
    let desktopCollapsed = false;
    let mobileOpen = false;

    function sync() {
      const isMobile = mq.matches;
      appShell?.classList.toggle("is-rail-collapsed", !isMobile && desktopCollapsed);
      appShell?.classList.toggle("is-rail-open-mobile", isMobile && mobileOpen);
      if (backdrop) backdrop.hidden = !(isMobile && mobileOpen);
      const expanded = isMobile ? mobileOpen : !desktopCollapsed;
      toggleBtn?.setAttribute("aria-expanded", String(expanded));
    }

    function toggle() {
      if (mq.matches) mobileOpen = !mobileOpen;
      else desktopCollapsed = !desktopCollapsed;
      sync();
    }

    function closeMobile() {
      if (!mobileOpen) return;
      mobileOpen = false;
      sync();
    }

    toggleBtn?.addEventListener("click", toggle);
    backdrop?.addEventListener("click", closeMobile);
    mq.addEventListener("change", () => {
      mobileOpen = false;
      sync();
    });
    sync();

    return {
      toggle,
      closeMobile,
      isMobile: () => mq.matches,
      isMobileOpen: () => mq.matches && mobileOpen,
      sync,
    };
  }

  const createPalette = (options) => globalThis.AtlasMap.createPalette(options);

  function bindShellShortcuts({ sidebar, palette, canCloseMobileRail } = {}) {
    document.addEventListener("keydown", (e) => {
      const inInput = globalThis.AtlasBase.isEditableTarget(e.target);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (palette?.isOpen()) palette.close();
        else palette?.open();
        return;
      }

      if (e.key === "Escape") {
        if (palette?.isOpen()) {
          e.preventDefault();
          palette.close();
          return;
        }
        if (sidebar?.isMobileOpen() && (!canCloseMobileRail || canCloseMobileRail())) {
          e.preventDefault();
          sidebar.closeMobile();
        }
        return;
      }

      if (inInput || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "/") {
        e.preventDefault();
        palette?.open();
      } else if (e.key === "[" && !palette?.isOpen()) {
        e.preventDefault();
        sidebar?.toggle();
      }
    });
  }

  globalThis.AtlasShell = {
    createSidebar,
    createPalette,
    bindShellShortcuts,
  };
})();
