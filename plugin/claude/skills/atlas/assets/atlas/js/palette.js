/* Config-free command palette controller shared by the viewer search and explainer starters. */

export function createPalette({
  trigger,
  kbd,
  backdrop,
  input,
  results,
  emptyMessage = (q) => `No results match "${q}"`,
  getMatches,
  renderItem,
  onSelect,
  limit = 50,
} = {}) {
  let isOpen = false;
  let matches = [];
  let activeIdx = 0;
  let returnFocus = null;

  if (kbd && !/Mac|iPhone|iPad/i.test(navigator.platform || "")) {
    kbd.textContent = "Ctrl K";
  }

  function setActive(nextIdx) {
    const items = results?.querySelectorAll(".cmd-item");
    if (!items?.length) return;
    activeIdx = (nextIdx + items.length) % items.length;
    items.forEach((node, i) => {
      const active = i === activeIdx;
      node.setAttribute("aria-selected", String(active));
      if (active) node.scrollIntoView({ block: "nearest" });
    });
  }

  function select(item) {
    close();
    onSelect?.(item);
  }

  function render(query) {
    if (!results) return;
    const trimmed = query.trim();
    const terms = trimmed.toLowerCase().split(/\s+/).filter(Boolean);
    matches = getMatches ? getMatches(terms, trimmed) : [];
    activeIdx = 0;

    if (!matches.length) {
      const empty = document.createElement("div");
      empty.className = "cmd-empty";
      empty.textContent = emptyMessage(trimmed);
      results.replaceChildren(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    matches.slice(0, limit).forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmd-item";
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", String(idx === activeIdx));
      btn.dataset.index = String(idx);
      renderItem(btn, item, terms);
      btn.addEventListener("mouseenter", () => setActive(idx));
      btn.addEventListener("click", () => select(item));
      frag.append(btn);
    });
    results.replaceChildren(frag);
  }

  function open() {
    if (isOpen || !backdrop || !input) return;
    isOpen = true;
    returnFocus = document.activeElement;
    backdrop.hidden = false;
    input.value = "";
    render("");
    input.focus();
  }

  function close() {
    if (!isOpen || !backdrop) return;
    isOpen = false;
    backdrop.hidden = true;
    if (returnFocus && typeof returnFocus.focus === "function") {
      returnFocus.focus({ preventScroll: true });
      returnFocus = null;
    }
  }

  function toggle() {
    if (isOpen) close();
    else open();
  }

  trigger?.addEventListener("click", open);
  backdrop?.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });
  input?.addEventListener("input", () => render(input.value));
  input?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive(activeIdx + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(activeIdx - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = matches[activeIdx];
      if (item) select(item);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  });

  return {
    open,
    close,
    toggle,
    isOpen: () => isOpen,
  };
}
