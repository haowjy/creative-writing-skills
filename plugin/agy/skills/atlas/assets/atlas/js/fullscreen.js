let activeFullscreen = null;
let fullscreenEscWired = false;

function wireFullscreenEsc() {
  if (fullscreenEscWired) return;
  fullscreenEscWired = true;
  // Window bubble phase runs after document-level modal/palette/lightbox Esc handlers.
  addEventListener("keydown", (event) => {
    if (
      event.key !== "Escape" ||
      event.defaultPrevented ||
      !activeFullscreen ||
      !activeFullscreen.esc ||
      event.target?.closest?.("dialog, [role='dialog']")
    ) {
      return;
    }
    event.preventDefault();
    activeFullscreen.set(false);
  });
}

/**
 * Coordinates full-screen state across a page: at most one host is full screen at a time,
 * focus returns to the trigger on exit, and Esc exits unless a dialog or document handler consumed it.
 */
export function createFullscreen({ target, bodyClass = null, onChange = null, esc = true } = {}) {
  wireFullscreenEsc();
  let active = false;
  let returnFocus = null;
  const listeners = new Set();
  if (onChange) listeners.add(onChange);

  function set(next) {
    next = Boolean(next);
    if (active === next) return;
    if (next) {
      returnFocus = document.activeElement;
      if (activeFullscreen && activeFullscreen !== api) activeFullscreen.set(false);
    }
    active = next;
    target?.classList.toggle("is-fullscreen", next);
    if (bodyClass) document.body.classList.toggle(bodyClass, next);
    activeFullscreen = next ? api : null;
    for (const fn of listeners) fn(next);
    if (!next) {
      // A drill-down unmounts the trigger, and a click in Safari never focuses it.
      const focusTarget =
        returnFocus?.isConnected && returnFocus !== document.body
          ? returnFocus
          : target?.querySelector("[data-atlas-fullscreen]");
      returnFocus = null;
      if (focusTarget && typeof focusTarget.focus === "function") {
        focusTarget.focus({ preventScroll: true });
      }
    }
  }

  const api = {
    get active() {
      return active;
    },
    esc,
    set,
    toggle: () => set(!active),
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    dispose() {
      if (active) set(false);
      listeners.clear();
    },
  };
  return api;
}
