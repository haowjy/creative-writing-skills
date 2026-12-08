import { DARK, storageKey } from "./config.js";
import { adjustablePanel as createAdjustablePanel, el } from "./dom.js";
import { parsePage } from "./pages.js";

export { el };

/** Where the dev server serves the repo's files, relative to index.html. */
const REPO_ROOT = "repo/";

// ---- The side panel: the reader sets its width and hides it; both are kept in this browser ----

const PANEL_KEY = storageKey("panel");
const PANEL_WIDTH = 340;
const panelState = { width: PANEL_WIDTH, hidden: false };
try {
  const saved = JSON.parse(localStorage.getItem(PANEL_KEY)) ?? {};
  if (Number.isFinite(saved.width)) panelState.width = saved.width;
  panelState.hidden = saved.hidden === true;
} catch {
  // No storage: the default width, shown.
}
/** Lays out the workspace on screen now, or null when the view has no panel. */
let layPanel = null;

function setPanel(change) {
  Object.assign(panelState, change);
  try {
    localStorage.setItem(PANEL_KEY, JSON.stringify(panelState));
  } catch {
    // Not remembered; it still holds for this visit.
  }
  syncPanelButton();
  layPanel?.();
}

const PANEL_ICON_SVG =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M15 3v18"/></svg>';

/** Hides and shows the panel; the map draws it in its toolbar, which stays on screen in full screen. */
export const panelToggle = {
  get open() {
    return !panelState.hidden;
  },
  toggle: () => setPanel({ hidden: !panelState.hidden }),
};

/** The top bar's panel button, for the journeys view, which has no map toolbar. */
export const panelButton = el("button", {
  type: "button",
  class: "icon-button panel-button",
  "aria-label": "Hide details",
  title: "Hide details",
  onclick: panelToggle.toggle,
});
panelButton.innerHTML = PANEL_ICON_SVG;
function syncPanelButton() {
  const hidden = panelState.hidden;
  panelButton.setAttribute("aria-label", hidden ? "Show details" : "Hide details");
  panelButton.title = hidden ? "Show details" : "Hide details";
  panelButton.setAttribute("aria-expanded", String(!hidden));
}
syncPanelButton();

/** Shows the panel if the reader hid it: they picked something whose detail is in it. */
export function showPanel() {
  if (panelState.hidden) setPanel({ hidden: false });
}

/**
 * Gives the workspace `host` the width the reader chose for its `panel`, and an edge to drag: the
 * edge resizes the panel, a double-click resets it, and the arrow keys move it. On a narrow screen
 * the panel sits under the diagram and none of this applies.
 */
export function adjustablePanel(host, panel) {
  return createAdjustablePanel(host, panel, {
    defaultWidth: PANEL_WIDTH,
    maxWidth: 900,
    getState: () => panelState,
    onWidth: (width) => {
      panelState.width = width;
    },
    onCommit: (width) => setPanel({ width }),
    onRegister: (follow) => {
      layPanel = follow;
      return () => {
        if (layPanel === follow) layPanel = null;
      };
    },
  });
}

/**
 * A repo path as the dev server answers it: { kind: "dir", entries: [{ name, dir }] },
 * { kind: "image", url }, or { kind: "text", text }.
 */
export async function fetchRepoEntry(path) {
  const root = new URL(REPO_ROOT, location.href);
  const url = new URL(REPO_ROOT + path.split("/").map(encodeURIComponent).join("/"), location.href);
  // `path` can come from the address bar (#doc/). Check the URL the browser will request, not
  // the string: URL parsing turns %2e%2e into .. and moves a ? tail into the query.
  const requested = url.pathname.startsWith(root.pathname)
    ? decodeURIComponent(url.pathname.slice(root.pathname.length))
    : null;
  if (url.origin !== root.origin || url.search || url.hash || requested !== path) {
    throw new Error(`${path}: not a file in this repository`);
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${path}: ${response.status} ${response.statusText}`.trim());
  const type = response.headers.get("content-type") ?? "";
  if (type.startsWith("application/json")) return { kind: "dir", entries: await response.json() };
  if (type.startsWith("image/")) return { kind: "image", url: url.href };
  return { kind: "text", text: await response.text() };
}

/** Where the dev server serves a repo file (an image's `src`). */
export const repoUrl = (path) =>
  new URL(REPO_ROOT + path.split("/").map(encodeURIComponent).join("/"), location.href).href;

/** A repo file's text. */
export async function fetchRepoFile(path) {
  const entry = await fetchRepoEntry(path);
  if (entry.kind !== "text") throw new Error(`${path}: not a text file`);
  return entry.text;
}

export const fetchPage = async (path) => parsePage(await fetchRepoFile(path));

// ---- Theme: follows the system until the reader pins one ----

const THEME_KEY = storageKey("theme");
const themeListeners = new Set();
const systemDark = matchMedia("(prefers-color-scheme: dark)");
let pinned = null;
export const currentTheme = () => pinned ?? (systemDark.matches ? "dark" : "light");

/** Puts <html> in the theme: the token files' dark attribute on or off. */
function applyTheme() {
  const html = document.documentElement;
  const dark = currentTheme() === "dark";
  if (dark) html.setAttribute(DARK.attribute, DARK.value);
  else html.removeAttribute(DARK.attribute);
  html.style.colorScheme = dark ? "dark" : "light";
  for (const cb of themeListeners) cb();
}

try {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") pinned = saved;
} catch {
  // No storage: follow the system.
}
applyTheme();
systemDark.addEventListener("change", applyTheme);

export const onThemeChange = (cb) => themeListeners.add(cb);

export function pinTheme(theme) {
  pinned = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Not remembered; the pin still holds for this visit.
  }
  applyTheme();
}
