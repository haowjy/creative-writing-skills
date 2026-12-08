/* Config-free DOM helpers shared by the viewer shell and standalone map bundle. */

/** el("a", { href, class }, child, ...): children are nodes or strings; false/null are skipped. */
export function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs ?? {})) {
    if (value == null || value === false) continue;
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? "" : value);
  }
  node.append(...children.flat().filter((c) => c != null && c !== false));
  return node;
}

/**
 * Gives `host` a draggable edge to resize its `panel`: dragging resizes it, double-click resets
 * it, and ArrowLeft/ArrowRight nudge it. On a narrow screen the panel stacks and this steps aside.
 */
export function adjustablePanel(
  host,
  panel,
  {
    defaultWidth = 340,
    maxWidth = 900,
    minHostWidth = 0,
    getState,
    onWidth,
    onCommit,
    onRegister,
  } = {},
) {
  const wide = matchMedia("(min-width: 720px)");
  let localWidth = defaultWidth;
  const read = () => (getState ? getState() : { width: localWidth, hidden: false });
  const grip = el("div", {
    class: "panel-grip",
    role: "separator",
    tabindex: "0",
    "aria-orientation": "vertical",
    "aria-label": "Resize the details panel",
    title: "Drag to resize; double-click to reset",
  });
  host.append(grip);

  // The panel keeps a readable width, and the diagram keeps room beside it.
  const fit = (w) => Math.round(Math.max(240, Math.min(w, maxWidth, host.clientWidth - 320)));
  function lay() {
    const { width, hidden } = read();
    const on = wide.matches && host.clientWidth >= minHostWidth;
    const shown = hidden ? 0 : fit(width);
    host.style.gridTemplateColumns = on ? `minmax(0, 1fr) ${shown}px` : "";
    if (getState) panel.hidden = on && hidden;
    grip.hidden = !on || hidden;
    grip.style.right = `${shown - 4}px`;
    grip.setAttribute("aria-valuenow", String(shown));
  }

  function applyWidth(next, commit) {
    if (onWidth) onWidth(next);
    else localWidth = next;
    if (commit && onCommit) onCommit(next);
    else lay();
  }

  grip.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    grip.setPointerCapture(event.pointerId);
    host.classList.add("resizing");
  });
  grip.addEventListener("pointermove", (event) => {
    if (!grip.hasPointerCapture(event.pointerId)) return;
    applyWidth(fit(host.getBoundingClientRect().right - event.clientX), false);
  });
  const drop = () => {
    host.classList.remove("resizing");
    onCommit?.(read().width);
  };
  grip.addEventListener("pointerup", drop);
  grip.addEventListener("pointercancel", drop);
  grip.addEventListener("dblclick", () => applyWidth(defaultWidth, true));
  grip.addEventListener("keydown", (event) => {
    const step = { ArrowLeft: 16, ArrowRight: -16 }[event.key];
    if (!step) return;
    event.preventDefault();
    applyWidth(fit(fit(read().width) + step), true);
  });
  const follow = () => lay();
  wide.addEventListener("change", follow);
  addEventListener("resize", follow);
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(follow) : null;
  observer?.observe(host);
  const unregister = onRegister?.(follow);
  lay();
  return () => {
    wide.removeEventListener("change", follow);
    removeEventListener("resize", follow);
    observer?.disconnect();
    unregister?.();
  };
}

/** Copies `text` to the clipboard, falling back to execCommand when the clipboard API is absent. */
export async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Without a secure page the clipboard API is absent; the old route still copies.
    }
  }
  const area = el("textarea", { readonly: true, style: "position:fixed;opacity:0" });
  area.value = text;
  document.body.append(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}
