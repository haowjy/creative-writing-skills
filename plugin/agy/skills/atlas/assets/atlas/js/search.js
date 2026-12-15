import { el } from "./dom.js";
import { boxLabelParts } from "./pages.js";
import { createPalette } from "./palette.js";

const SEARCH_ICON =
  '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';

function stripInlineMarkdown(text) {
  return String(text || "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .trim();
}

function buildSearchIndex(levels) {
  const entries = [];
  for (const level of levels.values()) {
    const nodes = level.page.mermaid?.nodes ?? [];
    for (const node of nodes) {
      if (node.kind === "note") continue;
      const { name: label, role } = boxLabelParts(node.label);
      const name = label.trim();
      const sub = role.trim();
      const section = level.page.sections.find((s) => s.id === node.id);
      const desc = section?.paragraphs.join(" ") ?? "";
      const paths =
        section?.items
          .filter((it) => it.key === "Paths")
          .map((it) => it.value)
          .join(" ") ?? "";
      const title = name || node.id;
      const summary = sub || stripInlineMarkdown(section?.paragraphs[0] ?? "");
      const levelLabel = level.trail.length
        ? `${level.trail.at(-1).title} › ${level.title}`
        : level.title;
      entries.push({
        levelId: level.id,
        levelTitle: levelLabel,
        boxId: node.id,
        title,
        sub: summary,
        kind: node.kind,
        titleLower: title.toLowerCase(),
        idLower: node.id.toLowerCase(),
        haystack:
          `${title} ${sub} ${node.id} ${node.kind} ${levelLabel} ${desc} ${paths}`.toLowerCase(),
      });
    }
  }
  return entries;
}

function scoreMatch(item, queryLower) {
  if (item.idLower === queryLower || item.titleLower === queryLower) return 0;
  if (item.titleLower.startsWith(queryLower) || item.idLower.startsWith(queryLower)) return 1;
  if (item.titleLower.includes(queryLower) || item.idLower.includes(queryLower)) return 2;
  return 3;
}

export function createSearch(levels, onSelect) {
  const searchIndex = buildSearchIndex(levels);
  const isMac = /Mac|iPhone|iPad/i.test(navigator.platform || "");

  const searchTrigger = el("button", {
    type: "button",
    class: "search-trigger",
    "aria-label": "Search boxes",
    title: `Search boxes (${isMac ? "⌘K" : "Ctrl+K"} or /)`,
  });
  searchTrigger.innerHTML = SEARCH_ICON;
  searchTrigger.append(
    el("span", { class: "search-trigger-label" }, "Search boxes…"),
    el("kbd", { class: "kbd" }, isMac ? "⌘K" : "Ctrl K"),
  );

  const cmdInput = el("input", {
    type: "text",
    class: "cmd-input",
    placeholder: "Search boxes across all levels…",
    "aria-label": "Search boxes across all levels",
    autocomplete: "off",
    spellcheck: "false",
  });
  const cmdSearchIcon = el("span", { class: "cmd-search-icon", "aria-hidden": "true" });
  cmdSearchIcon.innerHTML = SEARCH_ICON;
  const cmdResults = el("div", { class: "cmd-results", role: "listbox", "aria-label": "Boxes" });
  const cmdDialog = el(
    "div",
    { class: "cmd-dialog", role: "dialog", "aria-modal": "true", "aria-label": "Search boxes" },
    el(
      "div",
      { class: "cmd-input-row" },
      cmdSearchIcon,
      cmdInput,
      el("kbd", { class: "kbd" }, "Esc"),
    ),
    cmdResults,
  );
  const cmdBackdrop = el("div", { class: "cmd-backdrop", hidden: true }, cmdDialog);

  const palette = createPalette({
    trigger: searchTrigger,
    backdrop: cmdBackdrop,
    input: cmdInput,
    results: cmdResults,
    emptyMessage: (q) => `No boxes match "${q}"`,
    getMatches: (terms, trimmed) => {
      const queryLower = trimmed.toLowerCase();
      return terms.length
        ? searchIndex
            .filter((entry) => terms.every((t) => entry.haystack.includes(t)))
            .sort((a, b) => scoreMatch(a, queryLower) - scoreMatch(b, queryLower))
        : searchIndex;
    },
    renderItem: (btn, entry) => {
      const titleRow = el(
        "span",
        { class: "cmd-item-title-row" },
        el("span", { class: "cmd-item-title" }, entry.title),
        el("span", { class: `chip kind-${entry.kind}` }, entry.kind),
      );
      const main = el(
        "span",
        { class: "cmd-item-main" },
        titleRow,
        entry.sub ? el("span", { class: "cmd-item-sub" }, entry.sub) : null,
      );
      btn.append(main, el("span", { class: "cmd-item-map" }, entry.levelTitle));
    },
    onSelect: (entry) => onSelect(entry.levelId, entry.boxId),
  });

  return {
    trigger: searchTrigger,
    backdrop: cmdBackdrop,
    get isOpen() {
      return palette.isOpen();
    },
    handleShortcut(event, inInput) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        palette.toggle();
        return true;
      }
      if (event.key === "/" && !inInput && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        palette.open();
        return true;
      }
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !event.target.closest?.("dialog") &&
        palette.isOpen()
      ) {
        event.preventDefault();
        palette.close();
        return true;
      }
      return false;
    },
  };
}
