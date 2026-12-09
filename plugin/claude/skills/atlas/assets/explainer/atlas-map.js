/* Bundled from assets/atlas/js/ (dom, palette, pages, frames, layout, route-grid, routes, fullscreen, map-panel, map) and assets/explainer/ (mount-maps) for file:// use. */
(() => {
  const __modules = {
  "./dom.js"(__exports, __require) {
/* Config-free DOM helpers shared by the viewer shell and standalone map bundle. */

/** el("a", { href, class }, child, ...): children are nodes or strings; false/null are skipped. */
function el(tag, attrs, ...children) {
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
function adjustablePanel(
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
async function copyText(text) {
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

  __exports.el = el;
  __exports.adjustablePanel = adjustablePanel;
  __exports.copyText = copyText;

  },
  "./palette.js"(__exports, __require) {
/* Config-free command palette controller shared by the viewer search and explainer starters. */

function createPalette({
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

  __exports.createPalette = createPalette;

  },
  "./pages.js"(__exports, __require) {
function boxLabelParts(label) {
  const [name, ...role] = label.split(/<br\s*\/?>/);
  const text = (html) => html.replace(/<[^>]+>/g, "");
  return { name: text(name), role: text(role.join(" ")) };
}

const NODE_KINDS = [
  "person",
  "client",
  "service",
  "store",
  "external",
  "files",
  "domain",
  "feature",
  "module",
  "package",
  "context",
  "group",
  "note",
];

/** The section list items each kind of page may carry. */
const MAP_KEYS = [
  "Kind",
  "Paths",
  "Docs",
  "Machines",
  "Opens",
  "Breaks",
  "Drift",
  "See",
  "Keys",
  "Shot",
];
const JOURNEY_KEYS = ["Map", "Machines", "Shot"];

const ID = "[A-Za-z][A-Za-z0-9_-]*";
// A hyphen joins two parts of an id; one before an arrow's dashes ("a-->>b") is the arrow's.
const SEQ_ID = "[A-Za-z][A-Za-z0-9_]*(?:-[A-Za-z0-9_]+)*";
const LINE = {
  header: /^flowchart (LR|RL|TB|TD|BT)$/,
  subgraph: new RegExp(`^subgraph (${ID})\\["([^"]+)"\\]$`),
  end: /^end$/,
  node: new RegExp(`^(${ID})\\["([^"]*)"\\]:::(\\w+)$`),
  edge: new RegExp(`^(${ID}) (-->|<-->|-\\.->)\\|"([^"]+)"\\| (${ID})$`),
  noteLink: new RegExp(`^(${ID}) -\\.- (${ID})$`),
  sequenceHeader: /^sequenceDiagram$/,
  participant: new RegExp(`^(?:participant|actor) (${SEQ_ID})(?: as .+)?$`),
  message: new RegExp(`^(${SEQ_ID}) ?(?:-->>|->>|--x|-x|--\\)|-\\))[+-]? ?(${SEQ_ID}): .+$`),
  note: new RegExp(`^Note (?:over|left of|right of) (${SEQ_ID})(?:, ?(${SEQ_ID}))?: .+$`),
  activation: new RegExp(`^(?:activate|deactivate) (${SEQ_ID})$`),
  sequenceBlock: /^(?:loop|alt|opt|par|critical|break|rect|else|and|option)(?: .*)?$|^autonumber$/,
};
// A label may break lines and shrink a role line, nothing else.
const LABEL_TAGS = /<br\/>|<\/?small>/g;

/**
 * @typedef {{ line: number, message: string }} Problem
 * @returns {{
 *   title: string, view: string | null, intro: string,
 *   mermaid: null | {
 *     type: "flowchart" | "sequence" | null, direction: "LR" | "RL" | "TB" | "TD" | "BT" | null, source: string, line: number, endLine: number | null,
 *     nodes: {id, label, kind, line, frame: string | null}[], frames: {id, label, line, nodes: string[]}[],
 *     edges: {from, to, both, handedIn, label, step, line}[],
 *     noteLinks: {from, to, line}[],
 *     positions: {id, x, y, line}[],
 *     participants: {id, line}[],
 *   },
 *   sections: { id: string, line: number, paragraphs: string[], items: { key: string | null, value: string, line: number }[] }[],
 *   problems: Problem[],
 * }}
 */
function parsePage(text) {
  const lines = text.split("\n");
  const page = { title: "", view: null, intro: "", mermaid: null, sections: [], problems: [] };
  const fail = (line, message) => page.problems.push({ line, message });
  let fence = null; // { length, kind: "mermaid" | "other" } inside a fenced block
  let section = null;
  let paragraph = [];
  const introParts = [];

  const endParagraph = () => {
    if (!paragraph.length) return;
    const joined = paragraph.join(" ");
    if (section) section.paragraphs.push(joined);
    else if (page.title) introParts.push(joined);
    paragraph = [];
  };

  for (const [i, raw] of lines.entries()) {
    const n = i + 1;
    const line = raw.trim();
    const marker = /^(`{3,})\s*(\S*)\s*$/.exec(line);
    if (fence) {
      if (marker && marker[1].length >= fence.length && !marker[2]) {
        if (fence.kind === "mermaid") page.mermaid.endLine = n;
        fence = null;
      } else if (fence.kind === "mermaid") {
        parseMermaidLine(page.mermaid, line, n, fail);
        page.mermaid.source += `${line}\n`;
      }
      continue;
    }
    if (marker) {
      endParagraph();
      const kind = marker[2] === "mermaid" && !page.mermaid ? "mermaid" : "other";
      if (marker[2] === "mermaid") {
        if (page.mermaid) fail(n, "A second mermaid block: a page has one.");
        else
          page.mermaid = {
            type: null,
            direction: null,
            source: "",
            line: n,
            endLine: null,
            nodes: [],
            frames: [],
            edges: [],
            noteLinks: [],
            positions: [],
            participants: [],
          };
      }
      fence = { length: marker[1].length, kind };
      continue;
    }
    const view = !section && /^- View:\s*(.*)$/.exec(line);
    if (view) {
      if (page.view !== null) fail(n, "A page has only one View line.");
      else if (!view[1]) fail(n, "A View line needs a value.");
      else page.view = view[1];
      continue;
    }
    const heading = /^(#{1,6}) (.+)$/.exec(line);
    if (heading) {
      endParagraph();
      if (heading[1] === "#" && !page.title) page.title = heading[2];
      else if (heading[1] === "##") {
        section = { id: heading[2], line: n, paragraphs: [], items: [] };
        page.sections.push(section);
      }
      continue;
    }
    if (!line) {
      endParagraph();
      continue;
    }
    if (section && line.startsWith("- ")) {
      endParagraph();
      const item = /^- ([A-Za-z]+): ?(.*)$/.exec(line);
      section.items.push(
        item
          ? { key: item[1], value: item[2], line: n }
          : { key: null, value: line.slice(2), line: n },
      );
      continue;
    }
    paragraph.push(line);
  }
  endParagraph();
  for (const frame of page.mermaid?.frames ?? [])
    if (frame.open) {
      fail(frame.line, `frame ${frame.id} has no matching end.`);
      for (const id of frame.nodes) {
        const node = page.mermaid.nodes.find((candidate) => candidate.id === id);
        if (node) node.frame = frame.id;
      }
      delete frame.open;
    }
  page.intro = introParts.join("\n\n");
  return page;
}

/**
 * The lines of a page's authored box positions, `%% at <id> <x> <y>`, one per box, for the boxes of
 * `positions` (id → { x, y } of the box's top-left corner in layout units). Shifted so the top-left
 * of the arrangement is 0, 0 and rounded, so the same arrangement always writes the same lines.
 */
function positionLines(positions) {
  const at = [...positions];
  if (!at.length) return "";
  const x0 = Math.min(...at.map(([, p]) => p.x));
  const y0 = Math.min(...at.map(([, p]) => p.y));
  return at
    .map(([id, p]) => `%% at ${id} ${Math.round(p.x - x0)} ${Math.round(p.y - y0)}`)
    .join("\n");
}

/**
 * Replaces every `%% at` line inside the page's mermaid fenced block (as located by `parsePage`)
 * with `lines` (a newline-joined string from `positionLines`), leaving the rest of the file
 * untouched. Returns null if `text` has no closed mermaid block.
 */
function replacePositionLines(text, lines, mermaid = parsePage(text).mermaid) {
  if (!mermaid?.line || !mermaid.endLine) return null;
  const src = text.split("\n");
  const open = mermaid.line - 1;
  const close = mermaid.endLine - 1;
  const body = src.slice(open + 1, close);
  const posLine = body.find((l) => /^%% at(\s|$)/.test(l.trim()));
  const indentedLine = body.find((l) => /^\s+\S/.test(l));
  const indent = (posLine ?? indentedLine)?.match(/^(\s*)/)?.[1] ?? "  ";
  const kept = body.filter((l) => !/^%% at(\s|$)/.test(l.trim()));
  const next = lines
    ? lines
        .split("\n")
        .filter(Boolean)
        .map((l) => `${indent}${l}`)
    : [];
  return [...src.slice(0, open + 1), ...kept, ...next, ...src.slice(close)].join("\n");
}

function parseMermaidLine(mermaid, line, n, fail) {
  if (!line) return;
  if (line.startsWith("%%")) {
    if (mermaid.type === "flowchart" && /^%% at(\s|$)/.test(line)) {
      const m = new RegExp(`^%% at (${ID}) (-?\\d+) (-?\\d+)$`).exec(line);
      if (!m) fail(n, "A position line is `%% at <box id> <x> <y>` with whole numbers.");
      else if (mermaid.positions.some((p) => p.id === m[1]))
        fail(n, `Box ${m[1]} has two positions.`);
      else mermaid.positions.push({ id: m[1], x: Number(m[2]), y: Number(m[3]), line: n });
    }
    return;
  }
  if (!mermaid.type) {
    const header = LINE.header.exec(line);
    if (header) {
      mermaid.type = "flowchart";
      mermaid.direction = header[1];
    } else if (LINE.sequenceHeader.test(line)) mermaid.type = "sequence";
    else
      fail(
        n,
        `The mermaid block must start with a flowchart or sequenceDiagram header, not: ${line}`,
      );
    return;
  }
  if (mermaid.type === "sequence") return parseSequenceLine(mermaid, line, n, fail);
  const frame = LINE.subgraph.exec(line);
  if (frame) {
    if (
      mermaid.frames.some((candidate) => candidate.id === frame[1]) ||
      mermaid.nodes.some((node) => node.id === frame[1])
    ) {
      fail(n, `frame ${frame[1]} is declared more than once or conflicts with a box.`);
      return;
    }
    if (mermaid.frames.some((candidate) => candidate.open)) {
      fail(n, `nested frame ${frame[1]} is not supported; close the current frame first.`);
      return;
    }
    mermaid.frames.push({ id: frame[1], label: frame[2], line: n, nodes: [], open: true });
    return;
  }
  if (LINE.end.test(line)) {
    const open = mermaid.frames.find((candidate) => candidate.open);
    if (!open) fail(n, "end closes no frame.");
    else {
      delete open.open;
      for (const id of open.nodes) {
        const node = mermaid.nodes.find((candidate) => candidate.id === id);
        if (node) node.frame = open.id;
      }
    }
    return;
  }
  const open = mermaid.frames.find((candidate) => candidate.open);
  if (open) {
    const member = new RegExp(`^(${ID})$`).exec(line);
    if (member) {
      open.nodes.push(member[1]);
      return;
    }
  }
  let m = LINE.node.exec(line);
  if (m) {
    const bad = m[2].replace(LABEL_TAGS, "").match(/[<>]/);
    if (bad)
      fail(
        n,
        `Box ${m[1]}'s label holds "${bad[0]}": only <br/> and <small>...</small> are allowed.`,
      );
    if (open) open.nodes.push(m[1]);
    mermaid.nodes.push({ id: m[1], label: m[2], kind: m[3], line: n, frame: open?.id ?? null });
    return;
  }
  m = LINE.noteLink.exec(line);
  if (m) {
    mermaid.noteLinks.push({ from: m[1], to: m[2], line: n });
    return;
  }
  m = LINE.edge.exec(line);
  if (m) {
    const step = /^(\d+)\. /.exec(m[3]);
    mermaid.edges.push({
      from: m[1],
      to: m[4],
      both: m[2] === "<-->",
      // A dotted arrow is a dependency handed in (a port) or types alone, not a value import.
      handedIn: m[2] === "-.->",
      label: m[3],
      step: step ? Number(step[1]) : null,
      line: n,
    });
    return;
  }
  const tailOpen = mermaid.frames.find((candidate) => candidate.open);
  if (tailOpen)
    fail(n, `A mermaid line the format doesn't allow inside frame ${tailOpen.id}: ${line}`);
  else fail(n, `A mermaid line the format doesn't allow: ${line}`);
}

function parseSequenceLine(mermaid, line, n, fail) {
  const participants = (...ids) =>
    mermaid.participants.push(...ids.filter(Boolean).map((id) => ({ id, line: n })));
  const match = (re) => re.exec(line);
  const m =
    match(LINE.participant) ?? match(LINE.message) ?? match(LINE.note) ?? match(LINE.activation);
  if (m) participants(m[1], m[2]);
  else if (line === "end" || LINE.sequenceBlock.test(line)) return;
  else fail(n, `A sequenceDiagram line the format doesn't allow: ${line}`);
}

/**
 * The box a flow participant names: its id when one non-context box has it, else `<page>-<id>` (the
 * page file's name without .md, e.g. server-routes). `levels` is [{ id: page name, nodes }].
 * Returns { level, box } or { error }.
 */
function resolveParticipant(levels, name) {
  const hits = levels.flatMap((l) =>
    l.nodes
      .filter((n) => n.kind !== "context" && (n.id === name || `${l.id}-${n.id}` === name))
      .map((n) => ({ level: l, box: n })),
  );
  const bare = hits.filter((h) => h.box.id === name);
  if (bare.length > 1)
    return {
      error: `participant ${name} is the id of boxes on ${bare.map((h) => h.level.id).join(", ")}: write <page>-${name}, e.g. ${bare[0].level.id}-${name}.`,
    };
  if (hits.length !== 1)
    return {
      error: hits.length
        ? `participant ${name} names ${hits.length} boxes.`
        : `participant ${name} isn't a box id on any level page.`,
    };
  return hits[0];
}

/** The item of a section with this key, or undefined; a box may have no section of its own. */
const item = (section, key) => section?.items.find((it) => it.key === key);

/** Backtick-quoted repo paths in a list value. */
const pathsOf = (value) => [...value.matchAll(/`([^`]+)`/g)].map((m) => m[1]);

/** Markdown links in a list value: [{ label, href }]. */
const linksOf = (value) =>
  [...value.matchAll(/\[([^\]]*)\]\(([^)\s]+)\)/g)].map((m) => ({ label: m[1], href: m[2] }));

const isUrl = (href) => /^[a-z][a-z0-9+.-]*:/i.test(href);

/** A relative `href` from the page at repo path `from`: { path, fragment }, path null for a URL or one that climbs out of the repo. */
function resolveHref(from, href) {
  if (isUrl(href)) return { path: null, fragment: null, url: href };
  const [file, fragment = null] = href.split("#");
  const out = file === "" ? from.split("/") : from.split("/").slice(0, -1);
  if (file !== "") {
    for (const part of file.split("/")) {
      if (part === "..") {
        if (!out.length) return { path: null, fragment };
        out.pop();
      } else if (part !== "." && part !== "") out.push(part);
    }
  }
  return { path: out.join("/"), fragment };
}

const SHOT_REF = /^([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/;

/**
 * What a `Shot` item names in the screens manifest (the config's `screens`): `<shot>` or
 * `<shot>/<region>`. Returns { name, shot, region } (`region` null when the ref names none), or
 * { error } saying what is missing.
 */
function resolveShot(screens, ref) {
  const match = SHOT_REF.exec(ref);
  if (!match)
    return { error: `"${ref}" is not "<shot>" or "<shot>/<region>", in lowercase and hyphens` };
  const [, name, regionId] = match;
  const shot = screens?.[name];
  if (!shot) return { error: `no shot "${name}" in the screens manifest` };
  if (!regionId) return { name, shot, region: null };
  const region = shot.regions?.find((r) => r.id === regionId);
  if (!region) return { error: `shot "${name}" has no region "${regionId}"` };
  return { name, shot, region };
}

/** GitHub-style heading ids, so `page.md#heading` links land. */
const slug = (text) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s/g, "-");

/** A glob as a RegExp over repo paths: `*` is part of one segment, `**` any depth (`**` + `/` also matches none). */
function globRegExp(glob) {
  const source = glob
    .split(/(\*\*\/|\*\*|\*)/)
    .map((part) =>
      part === "**/"
        ? "(?:.*/)?"
        : part === "**"
          ? ".*"
          : part === "*"
            ? "[^/]*"
            : part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"),
    )
    .join("");
  return new RegExp(`^${source}$`);
}

/** The directory at the start of `path` that a segment glob (`apps/*`, only `*`) matches, or null: the "unit" a file belongs to. */
function unitOf(path, glob) {
  const depth = glob.split("/").length;
  const unit = path.split("/").slice(0, depth).join("/");
  return unit.split("/").length === depth && globRegExp(glob).test(unit) ? unit : null;
}

/** The text with the lines inside fenced code blocks blanked, so line numbers stay. */
function withoutFences(text) {
  let fence = 0;
  return text
    .split("\n")
    .map((line) => {
      const marker = /^(`{3,})\s*(\S*)\s*$/.exec(line.trim());
      if (fence) {
        if (marker && marker[1].length >= fence && !marker[2]) fence = 0;
        return "";
      }
      if (marker) {
        fence = marker[1].length;
        return "";
      }
      return line;
    })
    .join("\n");
}

/** The level pages README.md lists under "## The pages": [{ id, title, href }], in order. */
function levelLinks(readme) {
  const out = [];
  let inList = false;
  for (const line of withoutFences(readme).split("\n")) {
    if (line.startsWith("## ")) inList = line.trim() === "## The pages";
    const m = inList && /^- \[([^\]]*)\]\(([\w-]+)\.md\)/.exec(line);
    if (m) out.push({ id: m[2], title: m[1], href: `${m[2]}.md` });
  }
  return out;
}

/**
 * Every level page, the one set the viewer and check.mjs both use: the README's top levels, then
 * the page each box's `Opens` names, all in `mapDir`. `read(path)` returns a repo file's text. Each
 * top level is walked breadth-first before the next, so a page opened from two places keeps the
 * first parent found, System before Code, and a top level another one opens (Server, from System's
 * box) takes that parent too: its trail is where the reader drills in from.
 * Returns { roots: [{ id, title }], levels: Map id → { id, title, path, page, trail } } where
 * `title` is the name the nav and breadcrumb show (a top level's README label; a child's page title,
 * which loses its parent's "Server: " prefix here, as the heading the viewer shows does) and `trail` is the ancestors, root first: [{ title, hash }].
 */
async function loadLevelPages(read, mapDir) {
  const roots = levelLinks(await read(`${mapDir}/README.md`));
  const labels = new Map(roots.map((r) => [r.id, r.title]));
  const levels = new Map();
  for (const r of roots) {
    const queue = [{ id: r.id, path: `${mapDir}/${r.href}`, trail: [] }];
    while (queue.length) {
      const { id, path, trail } = queue.shift();
      if (levels.has(id)) continue;
      const page = parsePage(await read(path));
      // The breadcrumb names the parent, so a child's shown title drops the "Server: " the .md heading keeps for GitHub readers.
      if (trail.length) page.title = page.title.replace(`${trail.at(-1).page}: `, "");
      const title = labels.get(id) ?? page.title;
      levels.set(id, { id, title, path, page, trail });
      for (const s of page.sections) {
        const opens = linksOf(item(s, "Opens")?.value ?? "")[0];
        const target = opens && resolveHref(path, opens.href).path;
        if (!target?.startsWith(`${mapDir}/`) || !target.endsWith(".md")) continue;
        queue.push({
          id: target.slice(mapDir.length + 1, -3),
          path: target,
          trail: [...trail, { title, page: page.title, hash: `#${id}`, box: s.id }],
        });
      }
    }
  }
  return { roots: roots.map((r) => ({ id: r.id, title: r.title })), levels };
}

/** Where the dark theme's tokens sit when a config names no token files: `default-tokens.css`'s. */
const DEFAULT_DARK = { attribute: "data-theme", value: "dark" };

  __exports.boxLabelParts = boxLabelParts;
  __exports.NODE_KINDS = NODE_KINDS;
  __exports.MAP_KEYS = MAP_KEYS;
  __exports.JOURNEY_KEYS = JOURNEY_KEYS;
  __exports.parsePage = parsePage;
  __exports.positionLines = positionLines;
  __exports.replacePositionLines = replacePositionLines;
  __exports.resolveParticipant = resolveParticipant;
  __exports.item = item;
  __exports.pathsOf = pathsOf;
  __exports.linksOf = linksOf;
  __exports.resolveHref = resolveHref;
  __exports.resolveShot = resolveShot;
  __exports.slug = slug;
  __exports.globRegExp = globRegExp;
  __exports.unitOf = unitOf;
  __exports.withoutFences = withoutFences;
  __exports.levelLinks = levelLinks;
  __exports.loadLevelPages = loadLevelPages;
  __exports.DEFAULT_DARK = DEFAULT_DARK;

  },
  "./frames.js"(__exports, __require) {
/*
 * The geometry of frames (labeled outlines around boxes): how far a frame stands off its members,
 * where its label sits, and the shape a frame has for the boxes where they are now. A frame is derived
 * from its members whenever the map is drawn, never saved. No DOM.
 */

const GROUP_TOP = 40;
const GROUP_SIDE = 26;
const GROUP_BOTTOM = 26;
/** A broken frame outlines each member this far out. */
const MEMBER_OUTLINE = 4;

const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** The outline of a frame around member rectangles [{ x, y, w, h }]. */
function frameOutline(members) {
  const x = Math.min(...members.map((m) => m.x)) - GROUP_SIDE;
  const y = Math.min(...members.map((m) => m.y)) - GROUP_TOP;
  const x1 = Math.max(...members.map((m) => m.x + m.w)) + GROUP_SIDE;
  const y1 = Math.max(...members.map((m) => m.y + m.h)) + GROUP_BOTTOM;
  return { x, y, w: x1 - x, h: y1 - y };
}

const TITLE_HEIGHT = 14;
/** A box this close to a title counts as covering it. */
const TITLE_CLEAR = 4;

/** Where an unbroken frame's label sits (page.css: `.group-frame-label`), given its text's measured width. */
function insideTitle(outline, textWidth) {
  return {
    x: outline.x + 14,
    y: outline.y + 10,
    w: Math.min(textWidth + 10, outline.w - 28),
    h: TITLE_HEIGHT,
  };
}

/** The spots a broken frame's label may take: round each member's outline, above it first. */
function titleSpots(members, textWidth) {
  const w = textWidth + 10;
  const h = TITLE_HEIGHT;
  return members.flatMap((m) => {
    const x = m.x - MEMBER_OUTLINE + 10;
    const top = m.y - MEMBER_OUTLINE;
    return [
      { x, y: top - h, w, h },
      { x, y: m.y + m.h + MEMBER_OUTLINE, w, h },
      { x: m.x - MEMBER_OUTLINE - w, y: top, w, h },
      { x: m.x + m.w + MEMBER_OUTLINE, y: top, w, h },
    ];
  });
}

/** Whether a box lies on `spot`. */
const coversTitle = (box, spot) =>
  overlaps(box, {
    x: spot.x - TITLE_CLEAR,
    y: spot.y - TITLE_CLEAR,
    w: spot.w + 2 * TITLE_CLEAR,
    h: spot.h + 2 * TITLE_CLEAR,
  });

/**
 * Where a broken frame's label sits: the first of its spots no box covers, so a box dragged over
 * the frame never hides its name. When boxes cover every spot, the first is used.
 */
function memberTitle(members, rects, textWidth) {
  const spots = titleSpots(members, textWidth);
  return spots.find((spot) => ![...rects.values()].some((r) => coversTitle(r, spot))) ?? spots[0];
}

/**
 * Every frame as drawn, from `rects` (id → { x, y, w, h }) of the boxes: its outline, label, member
 * ids, `title` rect (as the label is drawn), `members` relative to the outline, and `fractured` when a box that is not a member lies
 * inside it, so it is drawn as a dashed outline round each member instead of one border. `noteIds`
 * are boxes that never break a frame; `titleWidth(label)` is a label's drawn width.
 */
function frameShapes(frames, rects, titleWidth, noteIds = new Set()) {
  const shapes = new Map();
  for (const frame of frames) {
    const members = frame.nodes.map((id) => ({ id, rect: rects.get(id) })).filter((m) => m.rect);
    if (!members.length) continue;
    const outline = frameOutline(members.map((m) => m.rect));
    const fractured = [...rects].some(
      ([id, rect]) => !frame.nodes.includes(id) && !noteIds.has(id) && overlaps(rect, outline),
    );
    const textWidth = titleWidth(frame.label);
    shapes.set(frame.id, {
      ...outline,
      title: fractured
        ? memberTitle(
            members.map((m) => m.rect),
            rects,
            textWidth,
          )
        : insideTitle(outline, textWidth),
      label: frame.label,
      nodes: frame.nodes,
      fractured,
      members: members.map(({ id, rect }) => ({
        id,
        x: rect.x - outline.x,
        y: rect.y - outline.y,
        w: rect.w,
        h: rect.h,
      })),
    });
  }
  return shapes;
}

  __exports.GROUP_TOP = GROUP_TOP;
  __exports.GROUP_SIDE = GROUP_SIDE;
  __exports.GROUP_BOTTOM = GROUP_BOTTOM;
  __exports.MEMBER_OUTLINE = MEMBER_OUTLINE;
  __exports.frameOutline = frameOutline;
  __exports.titleSpots = titleSpots;
  __exports.coversTitle = coversTitle;
  __exports.frameShapes = frameShapes;

  },
  "./layout.js"(__exports, __require) {
/*
 * Where a level's boxes go, from their measured (or estimated) sizes. ELK layered arranges the
 * graph in the page's flowchart direction, keeping frames as compound containers and prioritizing
 * numbered-path straightness. Authored `%% at` positions still win; unplaced boxes are placed by
 * ELK and kept clear of authored ones. No DOM: map.js measures, or callers fall back to estimates.
 */

const { frameOutline, GROUP_BOTTOM, GROUP_SIDE, GROUP_TOP } = __require("./frames.js");
/** Card text is 15px and 12px (page.css): at this zoom it remains readable on screen. */
const READABLE_ZOOM = 0.78;

const FIT_PAD = 10;
const AUTHORED_GAP = 40;
const SEARCH_STEP = 32;
const FALLBACK_ROW_GAP = 92;

const ELK_DIRECTION = {
  LR: "RIGHT",
  RL: "LEFT",
  TD: "DOWN",
  TB: "DOWN",
  BT: "UP",
};

let elkPromise = null;

async function getElk() {
  if (!elkPromise) {
    elkPromise = (async () => {
      // Browser sets globalThis.ELK via <script>; Bun exports mod.default; Node sets globalThis.ELK via UMD side effect.
      const ELK =
        globalThis.ELK ??
        (await import("../vendor/elk-0.10.0.bundled.js")).default ??
        globalThis.ELK;
      // Bun defines globalThis.self without document, making elk-worker skip module.exports.
      if (typeof document === "undefined" && typeof globalThis.self !== "undefined") {
        const prev = globalThis.self;
        globalThis.self = undefined;
        try {
          return new ELK();
        } finally {
          globalThis.self = prev;
        }
      }
      return new ELK();
    })();
  }
  return elkPromise;
}

const stripHtml = (text) =>
  String(text ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const wrapLines = (text, charW, maxW) => {
  if (!text) return 0;
  let lines = 1;
  let lineW = 0;
  for (const word of text.split(/\s+/)) {
    const w = word.length * charW;
    if (lineW > 0 && lineW + charW + w > maxW) {
      lines++;
      lineW = w;
    } else {
      lineW = lineW > 0 ? lineW + charW + w : w;
    }
  }
  return lines;
};

/**
 * Estimates a box's rendered size from its label text when no DOM measurement is available.
 * Calibrated to `.card` (min 120px, max 186px, 27px x-pad+border, 20px title line box, 15px sub
 * line) and `.note-card` (max 220px, 22px x-pad+border, 16.2px line) in page.css.
 */
function estimateNodeSize(node) {
  const [rawName, ...rawRole] = String(node.label ?? "")
    .replace(/<\/?small>/g, "")
    .split(/<br\s*\/?>/i);
  const name = stripHtml(rawName);
  const role = stripHtml(rawRole.join(" "));
  if (node.kind === "note") {
    const innerMax = 198;
    const w = Math.min(innerMax, name.length * 6.2);
    const lines = Math.max(1, wrapLines(name, 6.2, innerMax));
    return { width: Math.ceil(w + 22), height: Math.max(48, Math.ceil(16 + 16.2 * lines)) };
  }
  const padX = 27;
  const innerMax = 186 - padX;
  const contentWidth = Math.min(innerMax, Math.max(name.length * 7.3, role.length * 6.2));
  const width = Math.ceil(Math.max(120, Math.min(186, contentWidth + padX)));
  const innerWidth = Math.max(1, width - padX);
  const nameLines = Math.max(1, wrapLines(name, 7.3, innerWidth));
  const roleLines = role ? wrapLines(role, 6.2, innerWidth) : 0;
  return {
    width,
    height: Math.ceil(20 + nameLines * 20 + (roleLines ? 3 + roleLines * 15 : 0)),
  };
}

/** Estimates an arrow label's rendered size when no DOM measurement is available. */
function estimateLabelSize(edge) {
  const text = stripHtml(edge.label);
  if (!text) return { width: 0, height: 0 };
  const w = text.length * 6.6;
  return {
    width: Math.ceil(Math.min(124, w) + 14),
    height: Math.ceil(Math.max(1, Math.ceil(w / 124)) * 16 + 8),
  };
}

const frameRect = (frame, positions, sizes) => {
  const members = frame.nodes
    .map((id) => ({ position: positions.get(id), size: sizes.get(id) }))
    .filter((member) => member.position && member.size)
    .map(({ position, size }) => ({ x: position.x, y: position.y, w: size.width, h: size.height }));
  if (!members.length) return null;
  return { ...frameOutline(members), label: frame.label, nodes: frame.nodes };
};

const overlaps = (a, b, gap = 0) =>
  a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

function boundsOf(positions, sizes, frames) {
  let bounds = null;
  const grow = (x, y, w, h) => {
    bounds = bounds
      ? {
          x0: Math.min(bounds.x0, x),
          y0: Math.min(bounds.y0, y),
          x1: Math.max(bounds.x1, x + w),
          y1: Math.max(bounds.y1, y + h),
        }
      : { x0: x, y0: y, x1: x + w, y1: y + h };
  };
  for (const [id, position] of positions) {
    const size = sizes.get(id);
    if (size) grow(position.x, position.y, size.width, size.height);
  }
  for (const frame of frames.values()) {
    const rect = frameRect(frame, positions, sizes);
    if (rect) grow(rect.x, rect.y, rect.w, rect.h);
  }
  return bounds ?? { x0: 0, y0: 0, x1: 1, y1: 1 };
}

/** The zoom that fits bounds in area, leaving a margin. */
function fitZoom(bounds, area) {
  return Math.min(
    (area.width - 2 * FIT_PAD) / Math.max(1, bounds.x1 - bounds.x0),
    (area.height - 2 * FIT_PAD) / Math.max(1, bounds.y1 - bounds.y0),
  );
}

/**
 * Where the page's own positions say, and ELK's place for every box without one, moved to the
 * nearest spot that keeps AUTHORED_GAP round every placed box and leaves every frame outline, as
 * it would be with that box, clear of boxes that are not its members.
 */
function withAuthored(autoPositions, level, sizes, authored) {
  const frameDefs = level.frames ?? [];
  const notes = new Set(level.nodes.filter((n) => n.kind === "note").map((n) => n.id));
  const positions = new Map();
  for (const node of level.nodes) {
    const at = authored.get(node.id);
    if (at) positions.set(node.id, { x: at.x, y: at.y });
  }
  const rectOf = (id, p) => ({ x: p.x, y: p.y, w: sizes.get(id).width, h: sizes.get(id).height });
  const valid = (id, rect) => {
    const others = [...positions]
      .filter(([other]) => other !== id)
      .map(([other, p]) => [other, rectOf(other, p)]);
    if (others.some(([, r]) => overlaps(rect, r, AUTHORED_GAP))) return false;
    const all = new Map([...others, [id, rect]]);
    return frameDefs.every((frame) => {
      const members = frame.nodes.filter((m) => all.has(m)).map((m) => all.get(m));
      if (!members.length) return true;
      const outline = frameOutline(members);
      return [...all].every(
        ([other, r]) =>
          frame.nodes.includes(other) || notes.has(other) || !overlaps(outline, r, 16),
      );
    });
  };
  const neighbors = (id) => {
    const linked = [...level.edges, ...(level.noteLinks ?? [])].flatMap((e) =>
      e.from === id ? [e.to] : e.to === id ? [e.from] : [],
    );
    const mates = frameDefs.filter((f) => f.nodes.includes(id)).flatMap((f) => f.nodes);
    return [...linked, ...mates].filter((other) => positions.has(other));
  };
  for (const node of level.nodes) {
    if (positions.has(node.id) || !sizes.get(node.id)) continue;
    const { width: w, height: h } = sizes.get(node.id);
    const wanted = autoPositions.get(node.id) ?? { x: 0, y: 0 };
    let spot = valid(node.id, { ...wanted, w, h }) ? wanted : null;
    const anchors = neighbors(node.id).map((other) => rectOf(other, positions.get(other)));
    if (!anchors.length && positions.size)
      anchors.push(...[...positions].map(([other, p]) => rectOf(other, p)));
    for (const anchor of anchors) {
      if (spot) break;
      const cx = anchor.x + anchor.w / 2 - w / 2;
      const cy = anchor.y + anchor.h / 2 - h / 2;
      for (let k = 1; k <= 24 && !spot; k++) {
        const ring = [];
        for (let i = -k; i <= k; i++)
          for (let j = -k; j <= k; j++)
            if (Math.max(Math.abs(i), Math.abs(j)) === k)
              ring.push({ x: cx + i * SEARCH_STEP, y: cy + j * SEARCH_STEP });
        ring.sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy));
        spot = ring.find((c) => valid(node.id, { ...c, w, h })) ?? null;
      }
    }
    spot ??= {
      x: 0,
      y:
        Math.max(
          0,
          ...[...positions].map(([other, p]) => rectOf(other, p).y + rectOf(other, p).h),
        ) + FALLBACK_ROW_GAP,
    };
    positions.set(node.id, { x: Math.round(spot.x), y: Math.round(spot.y) });
  }
  return positions;
}

async function elkLayout(level, sizes, labelSize) {
  const frameDefs = level.frames ?? [];
  const nodeIds = new Set(level.nodes.map((n) => n.id));
  const containers = new Map([[null, []]]);
  for (const frame of frameDefs) containers.set(frame.id, []);
  for (const node of level.nodes) {
    const size = sizes.get(node.id);
    const bucket = containers.has(node.frame) ? containers.get(node.frame) : containers.get(null);
    bucket.push({ id: node.id, width: size.width, height: size.height });
  }
  const framePadding = `[top=${GROUP_TOP},left=${GROUP_SIDE},bottom=${GROUP_BOTTOM},right=${GROUP_SIDE}]`;
  const children = [
    ...containers.get(null),
    ...frameDefs
      .filter((frame) => containers.get(frame.id).length > 0)
      .map((frame) => ({
        id: `frame:${frame.id}`,
        layoutOptions: { "elk.padding": framePadding },
        children: containers.get(frame.id),
      })),
  ];
  const edges = [
    ...level.edges
      .filter((edge) => nodeIds.has(edge.from) && nodeIds.has(edge.to))
      .map((edge, i) => {
        const lbl = edge.label ? labelSize(edge) : null;
        return {
          id: `e${i}`,
          sources: [edge.from],
          targets: [edge.to],
          labels: lbl?.width
            ? [{ text: stripHtml(edge.label), width: lbl.width, height: lbl.height }]
            : [],
          layoutOptions:
            edge.step !== null
              ? {
                  "elk.layered.priority.straightness": "10",
                  "elk.layered.priority.direction": "10",
                }
              : {},
        };
      }),
    ...(level.noteLinks ?? [])
      .filter((link) => nodeIds.has(link.from) && nodeIds.has(link.to))
      .map((link, i) => ({
        id: `n${i}`,
        sources: [link.from],
        targets: [link.to],
      })),
  ];
  const elk = await getElk();
  const direction = ELK_DIRECTION[level.direction] ?? "DOWN";
  const run = (wrap) =>
    elk.layout({
      id: "root",
      layoutOptions: {
        "elk.algorithm": "layered",
        "elk.direction": direction,
        // Laying frames out with their contents turns off ELK's packing of unconnected boxes.
        ...(frameDefs.length && { "elk.hierarchyHandling": "INCLUDE_CHILDREN" }),
        "elk.edgeRouting": "ORTHOGONAL",
        "elk.spacing.nodeNode": "40",
        "elk.layered.spacing.nodeNodeBetweenLayers": "70",
        "elk.spacing.edgeLabel": "6",
        "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX",
        "elk.layered.crossingMinimization.strategy": "LAYER_SWEEP",
        ...(wrap && { "elk.layered.wrapping.strategy": "MULTI_EDGE", "elk.aspectRatio": "1.6" }),
      },
      children: structuredClone(children),
      edges: structuredClone(edges),
    });
  let graph = await run(false);
  // A long, thin page is a strip the reader would pan along: wrap it onto more rows. The bounds are
  // fixed, not the drawing area's, so a resize never moves anything.
  const across = direction === "RIGHT" || direction === "LEFT";
  const length = across ? graph.width : graph.height;
  const breadth = across ? graph.height : graph.width;
  if (length > STRIP.length && length > STRIP.ratio * breadth) graph = await run(true);
  const positions = new Map();
  const walk = (node, ox, oy) => {
    for (const child of node.children ?? []) {
      const x = ox + (child.x ?? 0);
      const y = oy + (child.y ?? 0);
      if (child.id.startsWith("frame:")) walk(child, x, y);
      else positions.set(child.id, { x: Math.round(x), y: Math.round(y) });
    }
  };
  walk(graph, 0, 0);
  return positions;
}

/** An automatic layout longer than `length` along its flow and `ratio` times its breadth wraps. */
const STRIP = { length: 1600, ratio: 4 };

/**
 * Lays out a level with ELK layered in the page's flowchart direction, keeping frames as compound
 * containers. `level.authored` (id → { x, y }) holds the positions the page itself carries; a box
 * with one stays there, and ELK places the rest around those.
 */
async function layoutLevel(level) {
  const authored = level.authored ?? new Map();
  const frameDefs = level.frames ?? [];
  const frames = new Map(frameDefs.map((frame) => [frame.id, frame]));
  const sizes = new Map(
    level.nodes.map((node) => [node.id, level.sizes?.get(node.id) ?? estimateNodeSize(node)]),
  );
  const labelSize = level.labelSize ?? estimateLabelSize;

  let positions;
  if (!level.nodes.length) {
    positions = new Map();
  } else if (level.nodes.every((node) => authored.has(node.id))) {
    positions = new Map(
      level.nodes.map((node) => {
        const at = authored.get(node.id);
        return [node.id, { x: at.x, y: at.y }];
      }),
    );
  } else {
    const autoPositions = await elkLayout(level, sizes, labelSize);
    positions = authored.size ? withAuthored(autoPositions, level, sizes, authored) : autoPositions;
  }

  const frameRects = new Map();
  for (const frame of frameDefs) {
    const rect = frameRect(frame, positions, sizes);
    if (rect) frameRects.set(frame.id, rect);
  }
  const bounds = boundsOf(positions, sizes, frames);
  return { positions, frames: frameRects, bounds };
}

/**
 * Lays out a parsed flowchart page using estimated box and label sizes, matching how headless
 * callers (`check.mjs`, `layout.mjs`, `test/routes.test.mjs`) lay out a page without a DOM.
 */
async function layoutPage(
  page,
  authored = new Map(page.mermaid.positions.map(({ id, x, y }) => [id, { x, y }])),
) {
  const { nodes, frames = [], edges, noteLinks, direction } = page.mermaid;
  const sizes = new Map(nodes.map((n) => [n.id, estimateNodeSize(n)]));
  const labelSize = estimateLabelSize;
  const level = { nodes, frames, edges, noteLinks, direction, sizes, labelSize, authored };
  const laid = await layoutLevel(level);
  const rects = new Map(
    nodes.map((n) => [
      n.id,
      {
        x: laid.positions.get(n.id).x,
        y: laid.positions.get(n.id).y,
        w: sizes.get(n.id).width,
        h: sizes.get(n.id).height,
      },
    ]),
  );
  const titleWidth = (label) => label.length * 8;
  const noteIds = new Set(nodes.filter((n) => n.kind === "note").map((n) => n.id));
  return {
    level,
    positions: laid.positions,
    bounds: laid.bounds,
    rects,
    sizes,
    labelSize,
    titleWidth,
    noteIds,
  };
}

  __exports.READABLE_ZOOM = READABLE_ZOOM;
  __exports.estimateNodeSize = estimateNodeSize;
  __exports.estimateLabelSize = estimateLabelSize;
  __exports.fitZoom = fitZoom;
  __exports.layoutLevel = layoutLevel;
  __exports.layoutPage = layoutPage;

  },
  "./route-grid.js"(__exports, __require) {
/*
 * The lane grid the router searches: what is free, what earlier arrows hold, and the search itself.
 * Nodes sit every `pitch` px on both axes, at absolute multiples of the pitch, so a route does not
 * shift when the drawing's extent changes. A node is free when it lies in no box's inflated
 * rectangle, no frame title and no earlier label; a horizontal move is also refused within
 * FRAME_CLEAR of a frame's horizontal border and a vertical one within FRAME_CLEAR of a vertical
 * border, so an arrow crosses a border squarely and never runs along it. An arrow's own end boxes
 * are the exception: the strip straight out from a side is open, for the stub only. Every node an
 * arrow passes or bends at is then held, so a later arrow neither shares its lane nor bends on it
 * (it may cross it). Because the search can only step on free nodes, any path it returns keeps the
 * clearances; nothing is repaired afterwards. No DOM.
 */

const CLEAR = 12;
const FRAME_CLEAR = 8;
/** An arrow's port may sit anywhere on a side but this far from its corners. */
const PORT_MARGIN = 10;

const BEND = 40;
const CROSS = 14;
const CROSS_STEP = 34;
const CROSS_FRAME = 40;
const ADJACENT = 5;
const OFF_CENTER = 0.3;
const LANES_BEYOND = 14;
const MAX_NODES = 150000;

const R = 0;
const D = 1;
const L = 2;
const U = 3;
const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];
const SIDE_DIR = [U, R, D, L]; // top, right, bottom, left: the way out of a box
/** Which way an arrow may move: 1 horizontally, 2 vertically. */
const axisOf = (dir) => (dir & 1 ? 2 : 1);
const BEND_BITS = 7;

const inflate = (r, c) => ({ x: r.x - c, y: r.y - c, w: r.w + 2 * c, h: r.h + 2 * c });

/**
 * `boxes` [{ id, x, y, w, h }], `titles` rectangles to keep clear, `outlines` the frame borders,
 * `frames` the rectangles of whole (not broken) frames.
 */
function createGrid({ boxes, titles, outlines, frames }) {
  const rects = [...boxes, ...titles, ...outlines];
  const x0 = Math.min(...rects.map((r) => r.x));
  const y0 = Math.min(...rects.map((r) => r.y));
  const x1 = Math.max(...rects.map((r) => r.x + r.w));
  const y1 = Math.max(...rects.map((r) => r.y + r.h));
  let pitch = 8;
  const size = () => {
    const m = LANES_BEYOND * pitch;
    return [Math.ceil((x1 - x0 + 2 * m) / pitch) + 2, Math.ceil((y1 - y0 + 2 * m) / pitch) + 2];
  };
  while (size()[0] * size()[1] > MAX_NODES && pitch < 16) pitch += 2;
  const [nx, ny] = size();
  const ox = Math.floor((x0 - LANES_BEYOND * pitch) / pitch) * pitch;
  const oy = Math.floor((y0 - LANES_BEYOND * pitch) / pitch) * pitch;
  const total = nx * ny;
  const px = (i) => ox + i * pitch;
  const py = (j) => oy + j * pitch;
  const ci = (x) => (x - ox) / pitch;
  const cj = (y) => (y - oy) / pitch;

  // What is there before any arrow is routed.
  const cover = new Uint8Array(total);
  const band = new Uint8Array(total); // 1: no horizontal move, 2: no vertical move
  const prox = new Uint8Array(total);
  const frameAt = new Uint8Array(total);
  // What the arrows routed so far hold.
  const occ = new Uint8Array(total); // bit 1 horizontal, 2 vertical, 4 bend
  const mainOcc = new Uint8Array(total);
  const labelHeld = new Uint8Array(total);
  // What the arrow being routed may do in its end boxes' strips.
  const exSub = new Uint8Array(total);
  const exAxis = new Uint8Array(total).fill(3);
  const exBlock = new Uint8Array(total);
  let touched = [];

  /** Calls fn(i, j) for the nodes in `r`: strictly inside when `strict`, else on or inside. */
  const each = (r, strict, fn) => {
    const span = (lo, hi, origin, n) => {
      const a = (lo - origin) / pitch;
      const b = (hi - origin) / pitch;
      return [
        Math.max(0, strict ? Math.floor(a) + 1 : Math.ceil(a)),
        Math.min(n - 1, strict ? Math.ceil(b) - 1 : Math.floor(b)),
      ];
    };
    const [i0, i1] = span(r.x, r.x + r.w, ox, nx);
    const [j0, j1] = span(r.y, r.y + r.h, oy, ny);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(i, j, j * nx + i);
  };

  for (const box of boxes) {
    const zone = inflate(box, CLEAR);
    each(zone, true, (_i, _j, n) => cover[n]++);
    each(inflate(zone, 3 * pitch), true, (i, j, n) => {
      const dx = Math.max(zone.x - px(i), px(i) - (zone.x + zone.w), 0);
      const dy = Math.max(zone.y - py(j), py(j) - (zone.y + zone.h), 0);
      const away = Math.floor(Math.max(dx, dy) / pitch);
      if (away < 3 && dx + dy > 0) prox[n] = Math.min(255, prox[n] + (3 - away) * 2);
    });
  }
  for (const title of titles) each(inflate(title, FRAME_CLEAR), true, (_i, _j, n) => cover[n]++);
  for (const o of outlines) {
    each(
      { x: o.x, y: o.y - FRAME_CLEAR, w: o.w, h: 2 * FRAME_CLEAR },
      true,
      (_i, _j, n) => (band[n] |= 1),
    );
    each(
      { x: o.x, y: o.y + o.h - FRAME_CLEAR, w: o.w, h: 2 * FRAME_CLEAR },
      true,
      (_i, _j, n) => (band[n] |= 1),
    );
    each(
      { x: o.x - FRAME_CLEAR, y: o.y, w: 2 * FRAME_CLEAR, h: o.h },
      true,
      (_i, _j, n) => (band[n] |= 2),
    );
    each(
      { x: o.x + o.w - FRAME_CLEAR, y: o.y, w: 2 * FRAME_CLEAR, h: o.h },
      true,
      (_i, _j, n) => (band[n] |= 2),
    );
  }
  frames.forEach((f, k) => {
    each(f, false, (_i, _j, n) => (frameAt[n] = k + 1));
  });

  const passable = (n, axis) =>
    cover[n] <= exSub[n] &&
    !exBlock[n] &&
    (exAxis[n] & axis) !== 0 &&
    !labelHeld[n] &&
    !(band[n] & axis) &&
    !(occ[n] & (axis | 4));

  /** Opens the strips straight out of each side of `ends` for the arrow about to be routed. */
  function begin(ends) {
    for (const box of ends) {
      each(inflate(box, CLEAR), true, (i, j, n) => {
        const x = px(i);
        const y = py(j);
        const along = (lo, hi, v) => v >= lo + PORT_MARGIN && v <= hi - PORT_MARGIN;
        let axis = 0;
        if (along(box.x, box.x + box.w, x) && y < box.y) axis = 2;
        else if (along(box.x, box.x + box.w, x) && y > box.y + box.h) axis = 2;
        else if (along(box.y, box.y + box.h, y) && x < box.x) axis = 1;
        else if (along(box.y, box.y + box.h, y) && x > box.x + box.w) axis = 1;
        touched.push(n);
        if (axis) {
          exSub[n]++;
          exAxis[n] &= axis;
        } else exBlock[n] = 1;
      });
    }
  }

  function end() {
    for (const n of touched) {
      exSub[n] = 0;
      exAxis[n] = 3;
      exBlock[n] = 0;
    }
    touched = [];
  }

  /**
   * Where an arrow may leave or enter `box`: { state, g, x, y, side, dir } per lane of each side whose
   * first node out is free. `state` is that node with the way out; g its cost to start there.
   */
  function ports(box, others) {
    const out = [];
    const zones = others.map((o) => inflate(o, CLEAR));
    for (let side = 0; side < 4; side++) {
      const dir = SIDE_DIR[side];
      const across = side === 0 || side === 2;
      const lo = across ? box.x : box.y;
      const hi = across ? box.x + box.w : box.y + box.h;
      const center = (lo + hi) / 2;
      const edge = [box.y, box.x + box.w, box.y + box.h, box.x][side];
      const first = across ? Math.ceil(ci(lo + PORT_MARGIN)) : Math.ceil(cj(lo + PORT_MARGIN));
      const last = across ? Math.floor(ci(hi - PORT_MARGIN)) : Math.floor(cj(hi - PORT_MARGIN));
      for (let k = first; k <= last; k++) {
        const along = across ? px(k) : py(k);
        const point = across ? { x: along, y: edge } : { x: edge, y: along };
        if (
          zones.some(
            (z) => point.x > z.x && point.x < z.x + z.w && point.y > z.y && point.y < z.y + z.h,
          )
        )
          continue;
        // The first node out: the nearest line beyond the side.
        let i;
        let j;
        if (side === 0) [i, j] = [k, Math.ceil(cj(edge)) - 1];
        else if (side === 2) [i, j] = [k, Math.floor(cj(edge)) + 1];
        else if (side === 1) [i, j] = [Math.floor(ci(edge)) + 1, k];
        else [i, j] = [Math.ceil(ci(edge)) - 1, k];
        if (i < 0 || j < 0 || i >= nx || j >= ny) continue;
        const n = j * nx + i;
        if (!passable(n, axisOf(dir))) continue;
        const stub = Math.abs(px(i) - point.x) + Math.abs(py(j) - point.y);
        out.push({
          state: n * 4 + dir,
          g: stub + Math.abs(along - center) * OFF_CENTER,
          x: point.x,
          y: point.y,
          side,
          dir,
        });
      }
    }
    return out;
  }

  // ---- The search ----

  const best = new Float32Array(total * 4);
  const seen = new Uint32Array(total * 4);
  const closed = new Uint32Array(total * 4);
  const from = new Int32Array(total * 4);
  let round = 0;
  let heapF = [];
  let heapS = [];

  function push(f, s) {
    let k = heapF.length;
    heapF.push(f);
    heapS.push(s);
    while (k > 0) {
      const up = (k - 1) >> 1;
      if (heapF[up] <= f) break;
      heapF[k] = heapF[up];
      heapS[k] = heapS[up];
      k = up;
    }
    heapF[k] = f;
    heapS[k] = s;
  }

  function pop() {
    const s = heapS[0];
    const f = heapF.pop();
    const t = heapS.pop();
    const n = heapF.length;
    if (n) {
      let k = 0;
      for (;;) {
        let c = 2 * k + 1;
        if (c >= n) break;
        if (c + 1 < n && heapF[c + 1] < heapF[c]) c++;
        if (heapF[c] >= f) break;
        heapF[k] = heapF[c];
        heapS[k] = heapS[c];
        k = c;
      }
      heapF[k] = f;
      heapS[k] = t;
    }
    return s;
  }

  /**
   * The cheapest way from `starts` [{ state, g }] to a state of `goals` (state → { extra }): the list
   * of states, each a node and the way it was entered, or null. Costs are length, bends, crossing
   * other arrows, crossing frame borders and nearness to boxes.
   */
  function search(starts, goals) {
    if (!starts.length || !goals.size) return null;
    round++;
    heapF = [];
    heapS = [];
    let gi0 = Infinity;
    let gi1 = -Infinity;
    let gj0 = Infinity;
    let gj1 = -Infinity;
    for (const state of goals.keys()) {
      const n = state >> 2;
      const i = n % nx;
      const j = (n / nx) | 0;
      gi0 = Math.min(gi0, i);
      gi1 = Math.max(gi1, i);
      gj0 = Math.min(gj0, j);
      gj1 = Math.max(gj1, j);
    }
    const h = (n) => {
      const i = n % nx;
      const j = (n / nx) | 0;
      return pitch * (Math.max(0, gi0 - i, i - gi1) + Math.max(0, gj0 - j, j - gj1));
    };
    const relax = (state, g, parent) => {
      if (seen[state] === round && best[state] <= g) return;
      seen[state] = round;
      best[state] = g;
      from[state] = parent;
      push(g + h(state >> 2), state);
    };
    for (const s of starts) relax(s.state, s.g, -1);
    while (heapF.length) {
      const state = pop();
      if (state < 0) return trace(~state);
      if (closed[state] === round) continue;
      closed[state] = round;
      const goal = goals.get(state);
      if (goal) {
        // A port's own cost is paid before it ends the search, so a dearer port waits its turn.
        if (!goal.extra) return trace(state);
        push(best[state] + goal.extra, ~state);
      }
      const n = state >> 2;
      const d = state & 3;
      const g = best[state];
      const i = n % nx;
      const j = (n / nx) | 0;
      const i2 = i + DX[d];
      const j2 = j + DY[d];
      if (i2 >= 0 && j2 >= 0 && i2 < nx && j2 < ny) {
        const n2 = j2 * nx + i2;
        const axis = axisOf(d);
        if (passable(n2, axis)) {
          let cost = pitch + prox[n2];
          if (occ[n2] & (3 - axis)) cost += mainOcc[n2] ? CROSS_STEP : CROSS;
          if (
            axis === 1
              ? (j > 0 && occ[n2 - nx] & 1) || (j < ny - 1 && occ[n2 + nx] & 1)
              : (i > 0 && occ[n2 - 1] & 2) || (i < nx - 1 && occ[n2 + 1] & 2)
          )
            cost += ADJACENT;
          if (frameAt[n2] !== frameAt[n]) cost += CROSS_FRAME;
          relax(n2 * 4 + d, g + cost, state);
        }
      }
      if (passable(n, 1) && passable(n, 2)) {
        relax(n * 4 + ((d + 1) & 3), g + BEND, state);
        relax(n * 4 + ((d + 3) & 3), g + BEND, state);
      }
    }
    return null;
  }

  function trace(state) {
    const states = [];
    for (let s = state; s !== -1; s = from[s]) states.push(s);
    return states.reverse();
  }

  // ---- What a finished arrow holds ----

  /** Holds the nodes of `states`; returns the undo list. */
  function hold(states, main, undo = []) {
    states.forEach((state, k) => {
      const n = state >> 2;
      const turns = states[k + 1] >> 2 === n || states[k - 1] >> 2 === n;
      undo.push(n, occ[n], mainOcc[n]);
      occ[n] |= turns ? BEND_BITS : axisOf(state & 3);
      if (main) mainOcc[n] = 1;
    });
    return undo;
  }

  /** Keeps later arrows out of `r` (a label); returns the undo list. */
  function holdRect(r, undo = []) {
    each(inflate(r, 5), true, (_i, _j, n) => {
      undo.push(~n, labelHeld[n], 0);
      labelHeld[n] = 1;
    });
    return undo;
  }

  function release(undo) {
    for (let k = undo.length - 3; k >= 0; k -= 3) {
      if (undo[k] < 0) labelHeld[~undo[k]] = undo[k + 1];
      else {
        occ[undo[k]] = undo[k + 1];
        mainOcc[undo[k]] = undo[k + 2];
      }
    }
  }

  const point = (state) => ({ x: px((state >> 2) % nx), y: py(((state >> 2) / nx) | 0) });
  const stateAt = (x, y, dir) => (Math.round(cj(y)) * nx + Math.round(ci(x))) * 4 + dir;
  const free = (x, y, axis) => {
    const i = Math.round(ci(x));
    const j = Math.round(cj(y));
    return i >= 0 && j >= 0 && i < nx && j < ny && passable(j * nx + i, axis);
  };

  return {
    pitch,
    bounds: { x0: px(0), y0: py(0), x1: px(nx - 1), y1: py(ny - 1) },
    begin,
    end,
    ports,
    search,
    hold,
    holdRect,
    release,
    point,
    stateAt,
    free,
  };
}


  __exports.CLEAR = CLEAR;
  __exports.FRAME_CLEAR = FRAME_CLEAR;
  __exports.PORT_MARGIN = PORT_MARGIN;
  __exports.createGrid = createGrid;
  __exports.D = D;
  __exports.R = R;

  },
  "./routes.js"(__exports, __require) {
/*
 * How a level's arrows run between its boxes and where their labels sit: orthogonal connector
 * routing on a lane grid (route-grid.js holds the grid and the search). Arrows are routed one at a
 * time, the numbered path first, each against everything the earlier ones hold, and an arrow is
 * committed only with a label place of its own: a straight run of the finished route where the
 * label touches no box, frame title or border, other label or other arrow. When the cheapest route
 * has no such run, the route is rebuilt to pass through one (a straight run chosen first, then the
 * route to and from it), nearest the direct way first. So the clearances hold for whatever is
 * routed; they are not repaired afterwards. If no route exists (boxes drawn on top of each other),
 * the arrow is a straight line and `exact` is false. No DOM.
 */

const { frameShapes, MEMBER_OUTLINE } = __require("./frames.js");
const { CLEAR, createGrid, D, R } = __require("./route-grid.js");
const ROUND = 10;
/** Room a label keeps from the ends of its run: a bend, a rounded corner or an arrowhead. */
const LABEL_MARGIN = 10;
const LABEL_APART = 2;
const ANCHOR_TRIES = 14;
const ANCHOR_SAMPLES = 6000;
const RESTARTS = 5;

const overlap = (a, b, gap = 0) =>
  a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

function roundedPath(points) {
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let k = 1; k < points.length - 1; k++) {
    const [a, b, c] = points.slice(k - 1, k + 2);
    const r = Math.min(
      ROUND,
      Math.hypot(b.x - a.x, b.y - a.y) / 2,
      Math.hypot(c.x - b.x, c.y - b.y) / 2,
    );
    const toward = (p) => {
      const len = Math.hypot(p.x - b.x, p.y - b.y) || 1;
      return { x: b.x + ((p.x - b.x) / len) * r, y: b.y + ((p.y - b.y) / len) * r };
    };
    const [p, q] = [toward(a), toward(c)];
    d += ` L ${p.x} ${p.y} Q ${b.x} ${b.y} ${q.x} ${q.y}`;
  }
  const last = points.at(-1);
  return `${d} L ${last.x} ${last.y}`;
}

/** The corners of a polyline given by every node it passes. */
function corners(points) {
  const out = [];
  for (const p of points) {
    const prev = out.at(-1);
    if (prev && prev.x === p.x && prev.y === p.y) continue;
    out.push(p);
    while (out.length > 2) {
      const [a, b, c] = out.slice(-3);
      if ((a.x === b.x && b.x === c.x) || (a.y === b.y && b.y === c.y)) out.splice(-2, 1);
      else break;
    }
  }
  return out;
}

/** True when a route of grid states passes through any node twice (a bend holds one node for several states). */
function revisits(states) {
  const nodes = states.map((s) => s >> 2).filter((n, k, all) => k === 0 || n !== all[k - 1]);
  return new Set(nodes).size !== nodes.length;
}

/** One pass over the arrows in `order`. */
function routeOnce({ boxes, frames = [], arrows }, order) {
  const list = [...boxes].map(([id, r]) => ({ id, ...r }));
  const byId = new Map(list.map((b) => [b.id, b]));
  const outlines = frames.flatMap((f) => f.outlines);
  const grid = createGrid({
    boxes: list,
    titles: frames.map((f) => f.title),
    outlines,
    frames: frames.filter((f) => f.solid).map((f) => f.outlines[0]),
  });
  const { pitch } = grid;
  const borders = outlines.flatMap((o) => [
    { x: o.x - 2, y: o.y - 2, w: o.w + 4, h: 4 },
    { x: o.x - 2, y: o.y + o.h - 2, w: o.w + 4, h: 4 },
    { x: o.x - 2, y: o.y, w: 4, h: o.h },
    { x: o.x + o.w - 2, y: o.y, w: 4, h: o.h },
  ]);
  const fixed = [...list, ...frames.map((f) => f.title), ...borders];
  const labels = [];
  const segments = [];

  /** Whether `rect` is clear of everything a label must stay off; `own` is this arrow's route, `host` the run the label sits on. */
  function labelFree(rect, own, host) {
    if (list.some((b) => overlap(rect, b, CLEAR))) return false;
    if (fixed.some((r) => overlap(rect, r, LABEL_APART))) return false;
    if (labels.some((r) => overlap(rect, r, LABEL_APART))) return false;
    const hits = (a, b) =>
      Math.min(a.x, b.x) <= rect.x + rect.w + 1 &&
      Math.max(a.x, b.x) >= rect.x - 1 &&
      Math.min(a.y, b.y) <= rect.y + rect.h + 1 &&
      Math.max(a.y, b.y) >= rect.y - 1;
    if (segments.some(([a, b]) => hits(a, b))) return false;
    for (let k = 1; k < own.length; k++) if (k !== host && hits(own[k - 1], own[k])) return false;
    return true;
  }

  /** The best free place for a label of `size` on one run of `points`, or null. */
  function placeLabel(points, size) {
    const w = size.width;
    const h = size.height;
    const lengths = [0];
    for (let k = 1; k < points.length; k++)
      lengths.push(
        lengths[k - 1] +
          Math.abs(points[k].x - points[k - 1].x) +
          Math.abs(points[k].y - points[k - 1].y),
      );
    const whole = lengths.at(-1);
    let best = null;
    for (let k = 1; k < points.length; k++) {
      const [a, b] = [points[k - 1], points[k]];
      const flat = a.y === b.y;
      const lo =
        (flat ? Math.min(a.x, b.x) : Math.min(a.y, b.y)) + (flat ? w : h) / 2 + LABEL_MARGIN;
      const hi =
        (flat ? Math.max(a.x, b.x) : Math.max(a.y, b.y)) - (flat ? w : h) / 2 - LABEL_MARGIN;
      if (lo > hi) continue;
      const mid = (lo + hi) / 2;
      for (let step = 0; ; step += 4) {
        for (const c of step ? [mid - step, mid + step] : [mid]) {
          if (c < lo || c > hi) continue;
          const rect = flat
            ? { x: c - w / 2, y: a.y - h / 2, w, h }
            : { x: a.x - w / 2, y: c - h / 2, w, h };
          const along = lengths[k - 1] + Math.abs(flat ? c - a.x : c - a.y);
          const score = Math.abs(along / whole - 0.5) * 100 + (flat ? 0 : 8) + step * 0.05;
          if ((!best || score < best.score) && labelFree(rect, points, k)) best = { rect, score };
        }
        if (step > hi - lo) break;
      }
    }
    return best?.rect ?? null;
  }

  /** The route from `A` to `B` with no label constraint: { states, start, goal } or null. */
  function plain(starts, goals) {
    const states = grid.search(starts, goals);
    if (!states) return null;
    return {
      states,
      start: starts.find((p) => p.state === states[0]),
      goal: goals.get(states.at(-1)).port,
    };
  }

  /** A route through a straight run of its own for the label: tries the runs nearest the direct way. */
  function viaRun(starts, goals, size, centers) {
    const { x0, y0, x1, y1 } = grid.bounds;
    const stride = Math.max(
      2,
      Math.ceil(Math.sqrt(((x1 - x0) * (y1 - y0)) / (pitch * pitch * ANCHOR_SAMPLES))),
    );
    const candidates = [];
    for (const flat of [true, false]) {
      const along = flat ? size.width : size.height;
      const lanes = Math.ceil((along / 2 + LABEL_MARGIN) / pitch);
      for (let y = y0; y <= y1; y += stride * pitch)
        for (let x = x0; x <= x1; x += stride * pitch) {
          const detour = centers.reduce((sum, c) => sum + Math.abs(c.x - x) + Math.abs(c.y - y), 0);
          candidates.push({ x, y, flat, lanes, detour: detour + (flat ? 0 : 20) });
        }
    }
    candidates.sort((a, b) => a.detour - b.detour);
    let tries = 0;
    for (const c of candidates) {
      if (tries >= ANCHOR_TRIES) break;
      const rect = {
        x: c.x - size.width / 2,
        y: c.y - size.height / 2,
        w: size.width,
        h: size.height,
      };
      const run = [];
      for (let k = -c.lanes; k <= c.lanes; k++)
        run.push(c.flat ? { x: c.x + k * pitch, y: c.y } : { x: c.x, y: c.y + k * pitch });
      if (!run.every((p) => grid.free(p.x, p.y, c.flat ? 1 : 2))) continue;
      if (!labelFree(rect, [], -1)) continue;
      const forward = c.flat ? R : D;
      const order =
        centers[0] && (c.flat ? centers[0].x > c.x : centers[0].y > c.y) ? [1, -1] : [-1, 1];
      for (const way of order) {
        const dir = way === -1 ? forward : forward ^ 2;
        const [first, last] = way === -1 ? [run[0], run.at(-1)] : [run.at(-1), run[0]];
        const middle = (way === -1 ? run : [...run].reverse())
          .slice(1, -1)
          .map((p) => grid.stateAt(p.x, p.y, dir));
        const startState = grid.stateAt(first.x, first.y, dir);
        const endState = grid.stateAt(last.x, last.y, dir);
        tries++;
        const held = grid.holdRect(rect);
        const one = grid.search(starts, new Map([[startState, { port: null }]]));
        if (!one) {
          grid.release(held);
          continue;
        }
        const prefix = [...one, ...middle, endState];
        const mark = grid.hold(prefix, false);
        const two = grid.search([{ state: endState, g: 0 }], goals);
        grid.release(mark);
        const states = two && [...one, ...middle, ...two];
        grid.release(held);
        // A route that doubles back over its own nodes (a port off the run's line turns twice to reach
        // the run) would drop the run's first nodes when straightened, and the label would lose its margin.
        if (!states || revisits(states)) continue;
        return {
          states,
          start: starts.find((p) => p.state === one[0]),
          goal: goals.get(two.at(-1)).port,
          rect,
        };
      }
    }
    return null;
  }

  const results = new Array(arrows.length);
  const centerOf = (b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

  for (const index of order) {
    const arrow = arrows[index];
    const A = byId.get(arrow.from);
    const B = byId.get(arrow.to);
    const size = arrow.label;
    grid.begin(A === B ? [A] : [A, B]);
    const others = list.filter((b) => b !== A && b !== B);
    const starts = grid.ports(A, others);
    const goals = new Map(
      grid.ports(B, others).map((p) => [(p.state >> 2) * 4 + (p.dir ^ 2), { extra: p.g, port: p }]),
    );
    let found = plain(starts, goals);
    let rect = null;
    let points = null;
    if (found) {
      points = corners([
        { x: found.start.x, y: found.start.y },
        ...found.states.map((s) => grid.point(s)),
        { x: found.goal.x, y: found.goal.y },
      ]);
      if (size) {
        rect = placeLabel(points, size);
        if (!rect) {
          const centers = [centerOf(A), centerOf(B)];
          const via = viaRun(starts, goals, size, centers);
          if (via) {
            found = via;
            rect = via.rect;
            points = corners([
              { x: via.start.x, y: via.start.y },
              ...via.states.map((s) => grid.point(s)),
              { x: via.goal.x, y: via.goal.y },
            ]);
          }
        }
      }
    }
    grid.end();
    if (!found) {
      const [p, q] = [centerOf(A), centerOf(B)];
      const horizontal = Math.abs(p.x - q.x) > Math.abs(p.y - q.y);
      const pt = (b, o) =>
        horizontal
          ? { x: o.x > centerOf(b).x ? b.x + b.w : b.x, y: centerOf(b).y }
          : { x: centerOf(b).x, y: o.y > centerOf(b).y ? b.y + b.h : b.y };
      results[index] = { points: [pt(A, q), pt(B, p)], label: null, exact: false };
      continue;
    }
    grid.hold(found.states, arrow.step !== null);
    if (rect) {
      grid.holdRect(rect);
      labels.push(rect);
    }
    for (let k = 1; k < points.length; k++) segments.push([points[k - 1], points[k]]);
    results[index] = { points, label: rect, exact: !size || Boolean(rect) };
  }

  let bounds = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const grow = (x0, y0, x1, y1) => {
    bounds = {
      x0: Math.min(bounds.x0, x0),
      y0: Math.min(bounds.y0, y0),
      x1: Math.max(bounds.x1, x1),
      y1: Math.max(bounds.y1, y1),
    };
  };
  for (const r of [...list, ...outlines, ...frames.map((f) => f.title), ...labels])
    grow(r.x, r.y, r.x + r.w, r.y + r.h);
  for (const r of results) {
    for (const p of r.points) grow(p.x, p.y, p.x, p.y);
    r.d = roundedPath(r.points);
  }
  return { arrows: results, bounds };
}

/** The order arrows are routed in: the numbered path first, then the shortest first. */
function priority({ boxes, arrows }) {
  const center = (id) => ({
    x: boxes.get(id).x + boxes.get(id).w / 2,
    y: boxes.get(id).y + boxes.get(id).h / 2,
  });
  const span = (e) => {
    const [p, q] = [center(e.from), center(e.to)];
    return Math.abs(p.x - q.x) + Math.abs(p.y - q.y);
  };
  return arrows
    .map((_, i) => i)
    .sort((i, j) => {
      const [a, b] = [arrows[i], arrows[j]];
      if ((a.step === null) !== (b.step === null)) return a.step === null ? 1 : -1;
      if (a.step !== null && a.step !== b.step) return a.step - b.step;
      return span(a) - span(b) || i - j;
    });
}

/**
 * Routes a level. `boxes` maps id → { x, y, w, h }; `frames` are [{ outlines: [rect], title: rect,
 * solid }] (a frame broken by a dragged-in box has one outline per member, and is not `solid`);
 * `arrows` are [{ from, to, label: { width, height } | null, step: number | null }].
 * Returns { arrows: [{ points, d, label: rect | null, exact }], bounds }, in the order of `arrows`.
 * An arrow that finds no route, or no label place, is routed again first, ahead of the rest:
 * earlier arrows and labels can wall a crowded box in.
 */
function routeArrows(input) {
  let order = priority(input);
  let best = null;
  for (let round = 0; round < RESTARTS; round++) {
    const routed = routeOnce(input, order);
    const failed = routed.arrows.flatMap((a, i) => (a.exact ? [] : [i]));
    if (!best || failed.length < best.failed) best = { routed, failed: failed.length };
    if (!failed.length) break;
    order = [...failed, ...order.filter((i) => !failed.includes(i))];
  }
  return best.routed;
}

/**
 * What the router is given for a level as the viewer draws it: `rects` of the boxes, `frames` from
 * frameShapes, the page's `edges` and `noteLinks`, and `labelSize(edge)` → { width, height }.
 */
function levelInput({ rects, frames, edges, noteLinks, labelSize }) {
  return {
    boxes: rects,
    frames: [...frames.values()].map((f) => ({
      outlines: f.fractured
        ? f.members.map((m) => ({
            x: f.x + m.x - MEMBER_OUTLINE,
            y: f.y + m.y - MEMBER_OUTLINE,
            w: m.w + 2 * MEMBER_OUTLINE,
            h: m.h + 2 * MEMBER_OUTLINE,
          }))
        : [{ x: f.x, y: f.y, w: f.w, h: f.h }],
      title: f.title,
      solid: !f.fractured,
    })),
    arrows: [
      ...edges.map((e) => ({
        from: e.from,
        to: e.to,
        label: e.label ? labelSize(e) : null,
        step: e.step,
      })),
      ...noteLinks.map((l) => ({ from: l.from, to: l.to, label: null, step: null })),
    ],
  };
}

/** Builds routeArrows() input for a laid-out page (from layoutPage), optionally with moved rects. */
function pageRouteInput(laid, rects = laid.rects) {
  return levelInput({
    rects,
    frames: frameShapes(laid.level.frames, rects, laid.titleWidth, laid.noteIds),
    edges: laid.level.edges,
    noteLinks: laid.level.noteLinks,
    labelSize: laid.labelSize,
  });
}

/** Routes a level as the viewer draws it: { arrows (one per edge), links (one per note link), bounds }. */
function routeLevel(level) {
  const { arrows, bounds } = routeArrows(levelInput(level));
  return {
    arrows: arrows.slice(0, level.edges.length),
    links: arrows.slice(level.edges.length),
    bounds,
  };
}

  __exports.routeArrows = routeArrows;
  __exports.levelInput = levelInput;
  __exports.pageRouteInput = pageRouteInput;
  __exports.routeLevel = routeLevel;

  },
  "./fullscreen.js"(__exports, __require) {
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
function createFullscreen({ target, bodyClass = null, onChange = null, esc = true } = {}) {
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

  __exports.createFullscreen = createFullscreen;

  },
  "./map-panel.js"(__exports, __require) {
const { copyText, el: domEl } = __require("./dom.js");
const { boxLabelParts, item, linksOf, NODE_KINDS, pathsOf, positionLines } = __require("./pages.js");
const plain = (label) => boxLabelParts(label).name;

/** Lightweight inline markdown renderer for standalone maps (no marked/server needed). */
function defaultPaintInline(node, markdown) {
  if (!markdown) return;
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (let m = re.exec(markdown); m; m = re.exec(markdown)) {
    if (m.index > last) node.append(document.createTextNode(markdown.slice(last, m.index)));
    if (m[1] !== undefined) node.append(domEl("code", null, m[1]));
    else if (m[2] !== undefined) node.append(domEl("strong", null, m[2]));
    else if (m[3] !== undefined) node.append(domEl("em", null, m[3]));
    else if (m[4] !== undefined) {
      const external = /^https?:\/\//i.test(m[5]);
      node.append(
        domEl(
          "a",
          {
            href: m[5],
            target: external ? "_blank" : null,
            rel: external ? "noreferrer" : null,
          },
          m[4],
        ),
      );
    }
    last = re.lastIndex;
  }
  if (last < markdown.length) node.append(document.createTextNode(markdown.slice(last)));
}

function createMapPanel({ page, path, nav, screens, env, resolveRoute, choose }) {
  const el = env.el ?? domEl;
  const paintInline = env.paintInline ?? defaultPaintInline;
  const pathLink = env.pathLink ?? ((p) => el("code", { class: "path" }, p));
  const { shotCrop, shotView, openLabel } = env;
  const panel = el("aside", { class: "panel", "aria-label": "Selected box" });

  function paragraph(markdown, className) {
    const p = el("p", { class: className });
    paintInline(p, markdown, path);
    return p;
  }

  /** Nothing selected: the boxes of this page, each with its one-line role, as a way in. */
  function overview() {
    return el(
      "div",
      { class: "panel-body" },
      el(
        "div",
        { class: "panel-intro" },
        el("h1", null, page.title, page.view && el("span", { class: "view-kind" }, page.view)),
        paragraph(page.intro, "panel-description"),
      ),
      el("h2", null, "Boxes on this page"),
      el(
        "ul",
        { class: "box-list" },
        page.mermaid.nodes
          .filter((n) => n.kind !== "note")
          .map((n) => {
            const section = page.sections.find((s) => s.id === n.id);
            return el(
              "li",
              null,
              el(
                "button",
                { type: "button", class: "link-button", onclick: () => choose(n.id) },
                plain(n.label),
              ),
              section?.paragraphs[0] && paragraph(section.paragraphs[0], "sub-line"),
            );
          }),
      ),
    );
  }

  function boxPanel(id) {
    const node = page.mermaid.nodes.find((n) => n.id === id);
    if (!node)
      return el(
        "div",
        { class: "panel-body" },
        el("p", { class: "doc-note" }, `No box "${id}" on this page.`),
      );
    // A box without a section of its own still shows its name, kind and arrows.
    const section = page.sections.find((s) => s.id === id) ?? { paragraphs: [], items: [] };
    const [sub, ...about] = section.paragraphs;
    const value = (key) => item(section, key)?.value;
    const paths = pathsOf(value("Paths") ?? "");
    return el("div", { class: "panel-body" }, [
      el(
        "button",
        { type: "button", class: "link-button back", onclick: () => choose(null) },
        "← All boxes",
      ),
      el(
        "div",
        { class: "panel-head" },
        el("h2", null, plain(node.label)),
        el("span", { class: `chip kind-${node.kind}` }, node.kind),
      ),
      sub && paragraph(sub, "sub"),
      ...about.map((text) => paragraph(text)),
      value("Shot") && shotCrop?.(screens, value("Shot")),
      ...section.items
        .filter((it) => it.key === "Breaks" || it.key === "Drift")
        .map((it) =>
          el(
            "div",
            { class: `callout is-${it.key.toLowerCase()}` },
            el(
              "strong",
              null,
              it.key === "Breaks" ? "Breaks a rule: " : "Docs and code disagree: ",
            ),
            inline(it.value),
          ),
        ),
      paths.length
        ? el(
            "section",
            null,
            el("h3", null, "Paths"),
            el(
              "ul",
              { class: "paths" },
              paths.map((p) => el("li", null, pathLink(p))),
            ),
          )
        : null,
      value("Keys") &&
        el("section", null, el("h3", null, "Keys it holds"), paragraph(value("Keys"))),
      links("Machines", value("Machines")),
      links("Docs", value("Docs")),
      connections(id),
      value("Shot") && shotView?.(screens, value("Shot")),
      links("See", value("See")),
      opensSection(id, value("Opens")),
    ]);
  }

  function opensSection(id, value) {
    if (!value) return null;
    const list = linksOf(value);
    if (list.length) return links("Opens", value);
    const target = value.trim();
    if (!target || !nav?.go) return null;
    const label = openLabel?.(target) ?? target;
    return el(
      "section",
      null,
      el("h3", null, "Opens"),
      el(
        "button",
        {
          type: "button",
          class: "link-button",
          onclick: () => nav.go(target, { transition: { direction: "down", box: id } }),
        },
        `Open ${label} →`,
      ),
    );
  }

  function inline(markdown) {
    const span = el("span");
    paintInline(span, markdown, path);
    return span;
  }

  function links(heading, value) {
    const list = linksOf(value ?? "");
    if (!list.length) return null;
    return el(
      "section",
      null,
      el("h3", null, heading),
      el(
        "ul",
        null,
        list.map((l) => {
          const to = resolveRoute(path, l.href);
          return el(
            "li",
            null,
            el(
              "a",
              {
                href: to?.href ?? l.href,
                target: to?.external ? "_blank" : null,
                rel: to?.external ? "noreferrer" : null,
              },
              l.label,
            ),
          );
        }),
      ),
    );
  }

  function connections(id) {
    const { nodes, edges } = page.mermaid;
    const label = (nid) => plain(nodes.find((n) => n.id === nid)?.label ?? nid);
    const rows = [];
    for (const e of edges) {
      if (e.from !== id && e.to !== id) continue;
      const other = e.from === id ? e.to : e.from;
      const arrow = e.both
        ? "↔"
        : e.from === id
          ? e.handedIn
            ? "⇢"
            : "→"
          : e.handedIn
            ? "⇠"
            : "←";
      rows.push(
        el(
          "li",
          null,
          `${arrow} `,
          el(
            "button",
            { type: "button", class: "link-button", onclick: () => choose(other) },
            label(other),
          ),
          el("div", { class: "edge-label" }, e.label),
        ),
      );
    }
    return rows.length
      ? el("section", null, el("h3", null, "Arrows"), el("ul", { class: "edges" }, rows))
      : null;
  }

  return {
    element: panel,
    select(id) {
      panel.replaceChildren(id ? boxPanel(id) : overview());
      panel.scrollTop = 0;
    },
  };
}

function createLegend({ el, page, positionsNow, savePositions }) {
  const canSave = Boolean(savePositions);
  let saveTimer = null;

  async function savePositionsToFile(event) {
    const button = event.currentTarget;
    const positions = positionsNow();
    if (!positions?.size) return;
    if (saveTimer) clearTimeout(saveTimer);
    button.classList.remove("is-error");
    button.disabled = true;
    button.textContent = "Saving…";
    try {
      await savePositions(positions);
      button.title = "Save the current box positions into this page's Mermaid block";
      button.textContent = "Saved";
      saveTimer = setTimeout(() => {
        button.textContent = "Save layout";
      }, 1500);
    } catch (error) {
      button.classList.add("is-error");
      button.title = error?.message ?? String(error);
      button.textContent = "Save failed";
      saveTimer = setTimeout(() => {
        button.classList.remove("is-error");
        button.title = "Save the current box positions into this page's Mermaid block";
        button.textContent = "Save layout";
      }, 3000);
    } finally {
      button.disabled = false;
    }
  }

  async function copyPositions(event) {
    const button = event.currentTarget;
    await copyText(positionLines(positionsNow()));
    button.textContent = "Copied";
    setTimeout(() => {
      button.textContent = "Copy box positions";
    }, 1500);
  }

  const kinds = NODE_KINDS.filter((kind) => page.mermaid?.nodes.some((n) => n.kind === kind));
  const summary = el("summary", { "aria-label": "Legend", title: "Legend & box positions" });
  summary.innerHTML =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>';
  return el(
    "details",
    { class: "legend" },
    summary,
    el(
      "p",
      { class: "legend-how" },
      el("strong", null, "How to read this: "),
      "follow numbered arrows in order; thin arrows are side paths. Select a box for detail. Drag boxes to move them.",
    ),
    el(
      "ul",
      null,
      kinds.map((kind) => el("li", null, el("span", { class: `swatch kind-${kind}` }), kind)),
      el("li", null, el("span", { class: "open-swatch" }), "opens a page"),
    ),
    el(
      "button",
      {
        type: "button",
        class: "text-button legend-copy",
        title: canSave
          ? "Save the current box positions into this page's Mermaid block"
          : "Copy the boxes' positions as lines to paste into this page's Mermaid block",
        onclick: canSave ? savePositionsToFile : copyPositions,
      },
      canSave ? "Save layout" : "Copy box positions",
    ),
  );
}

  __exports.createMapPanel = createMapPanel;
  __exports.createLegend = createLegend;

  },
  "./map.js"(__exports, __require) {
const { adjustablePanel: createAdjustablePanel, el: domEl } = __require("./dom.js");
const { frameShapes } = __require("./frames.js");
const { createFullscreen } = __require("./fullscreen.js");
const { fitZoom, layoutLevel, READABLE_ZOOM } = __require("./layout.js");
const { createLegend, createMapPanel } = __require("./map-panel.js");
const { boxLabelParts, item, linksOf } = __require("./pages.js");
const { routeLevel } = __require("./routes.js");

const React = globalThis.React;
const h = React.createElement;
const RF = globalThis.ReactFlow;
const { createContext, Fragment, useContext, useEffect, useMemo, useRef, useState } = React;

/** A small level is drawn no larger than this at Fit. */
const MAX_FIT_ZOOM = 1.1;
/** Room kept round the fitted drawing and the overlays. */
const FIT_PAD = 10;
/** The furthest the reader can zoom out. */
const MIN_ZOOM = 0.15;
/** Below the width where a map's details panel sits beside it (dom.js adjustablePanel). */
const PHONE = "(max-width: 719px)";
/** Text width at which an arrow's label wraps. */
const LABEL_WRAP = 124;

let nextMapId = 0;
const memoryLayouts = new Map();

/** Where the reader dragged this page's boxes: { id: { x, y } }, or {} (no storage, or nothing saved). */
function savedLayout(key) {
  if (memoryLayouts.has(key)) return memoryLayouts.get(key);
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

function saveLayout(key, positions) {
  if (positions) memoryLayouts.set(key, positions);
  else memoryLayouts.delete(key);
  try {
    if (positions) localStorage.setItem(key, JSON.stringify(positions));
    else localStorage.removeItem(key);
  } catch {
    // Not remembered across reloads; memoryLayouts still keeps it for this visit.
  }
}

/**
 * The drawn size of an arrow's label, { width, height }, before it is drawn: layout and routing
 * need it to keep labels clear. The font and padding come from the label's own CSS.
 */
function labelMeasurer(el) {
  const context = document.createElement("canvas").getContext("2d");
  const styleOf = (className) => {
    const probe = el(
      "div",
      { class: className, style: "position:absolute;visibility:hidden" },
      "x",
    );
    document.body.append(probe);
    const s = getComputedStyle(probe);
    const px = (v) => Number.parseFloat(v) || 0;
    const style = {
      font: `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`,
      line: px(s.lineHeight),
      padX: px(s.paddingLeft) + px(s.paddingRight) + px(s.borderLeftWidth) + px(s.borderRightWidth),
      padY: px(s.paddingTop) + px(s.paddingBottom) + px(s.borderTopWidth) + px(s.borderBottomWidth),
    };
    probe.remove();
    return style;
  };
  const styles = { step: styleOf("arrow-label is-step"), side: styleOf("arrow-label") };
  const cache = new Map();
  return (edge) => {
    const key = `${edge.step !== null}:${edge.label}`;
    if (cache.has(key)) return cache.get(key);
    const style = edge.step !== null ? styles.step : styles.side;
    context.font = style.font;
    const lines = [];
    for (const word of edge.label.split(/\s+/)) {
      const tried = lines.length ? `${lines.at(-1)} ${word}` : word;
      if (lines.length && context.measureText(tried).width <= LABEL_WRAP)
        lines[lines.length - 1] = tried;
      else lines.push(word);
    }
    const text = Math.max(...lines.map((l) => context.measureText(l).width));
    // Two pixels spare, so the browser's own wrapping never breaks a line the canvas kept whole.
    const size = {
      width: Math.ceil(text) + 2 + style.padX,
      height: Math.ceil(lines.length * style.line + style.padY),
    };
    cache.set(key, size);
    return size;
  };
}

/** The drawn width of a frame's label, which `.group-frame-label` sets in capitals and spaced letters. */
function titleMeasurer(el) {
  const context = document.createElement("canvas").getContext("2d");
  const probe = el("div", { class: "group-frame-label", style: "visibility:hidden" }, "x");
  const frame = el(
    "div",
    { class: "group-frame", style: "position:absolute;visibility:hidden" },
    probe,
  );
  document.body.append(frame);
  const s = getComputedStyle(probe);
  const font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  const spacing = Number.parseFloat(s.letterSpacing) || 0;
  frame.remove();
  return (label) => {
    context.font = font;
    const text = label.toUpperCase();
    return context.measureText(text).width + spacing * text.length;
  };
}

/** What a box needs to draw itself that isn't in its node: the selection. */
const Selection = createContext({ selectedId: null, linked: new Set() });

// Arrows draw their own paths (routes.js); a box keeps one handle each way only because React Flow
// draws no edge without them.
const handles = () => [
  h(RF.Handle, { key: "in", type: "target", position: RF.Position.Top, isConnectable: false }),
  h(RF.Handle, { key: "out", type: "source", position: RF.Position.Bottom, isConnectable: false }),
];

function Box({ data, id }) {
  const { selectedId, linked } = useContext(Selection);
  const { node } = data;
  const { name, role } = boxLabelParts(node.label);
  const state =
    selectedId === null
      ? ""
      : id === selectedId
        ? "is-selected"
        : linked.has(id)
          ? "is-linked"
          : "is-dim";
  return h(
    "div",
    {
      className: `card kind-${node.kind} ${data.opens ? "opens-page" : ""} ${state}`,
      title: data.opens ? "Opens its own page" : undefined,
    },
    ...handles(),
    h("div", { className: "card-label" }, name),
    role ? h("div", { className: "card-sub" }, role) : null,
  );
}

function Note({ data, id }) {
  const { selectedId, linked } = useContext(Selection);
  return h(
    "div",
    { className: `note-card ${selectedId !== null && !linked.has(id) ? "is-dim" : ""}` },
    ...handles(),
    boxLabelParts(data.node.label).name,
  );
}

function Frame({ data }) {
  const { selectedId, linked } = useContext(Selection);
  const dim = selectedId !== null && !data.nodes.some((id) => linked.has(id) || id === selectedId);
  const fractured = data.fractured === true;
  return h(
    "div",
    {
      className: `group-frame ${fractured ? "is-fractured" : ""} ${dim ? "is-dim" : ""}`,
      "aria-hidden": true,
    },
    h(
      "div",
      {
        className: "group-frame-label",
        style: data.title && { left: data.title.x, top: data.title.y },
      },
      data.label,
    ),
    fractured &&
      data.members?.map((member) =>
        h("div", {
          key: member.id,
          className: "frame-member-outline",
          style: {
            left: member.x - 4,
            top: member.y - 4,
            width: member.w + 8,
            height: member.h + 8,
          },
        }),
      ),
  );
}

const nodeTypes = { box: Box, note: Note, frame: Frame };

function Arrow({ data, markerEnd, markerStart }) {
  if (!data.route) return null;
  const { d, label } = data.route;
  return h(
    Fragment,
    null,
    h(RF.BaseEdge, { path: d, markerEnd, markerStart, interactionWidth: 0 }),
    label &&
      h(
        RF.EdgeLabelRenderer,
        null,
        h(
          "div",
          {
            className: data.labelClass,
            style: {
              transform: `translate(${label.x}px, ${label.y}px)`,
              width: label.w,
              height: label.h,
            },
          },
          data.text,
        ),
      ),
  );
}

const edgeTypes = { arrow: Arrow };

/** The arrowheads every edge refers to by id, colored from tokens by CSS. */
function Markers({ prefix }) {
  const arrow = (className) =>
    h(
      "marker",
      {
        key: className,
        id: `${prefix}-${className}`,
        viewBox: "0 0 10 10",
        refX: 9,
        refY: 5,
        markerWidth: 7,
        markerHeight: 7,
        orient: "auto-start-reverse",
        markerUnits: "strokeWidth",
      },
      h("path", { d: "M0,0 L10,5 L0,10 Z", className }),
    );
  return h(
    "svg",
    { className: "marker-defs", "aria-hidden": true, width: 0, height: 0 },
    h("defs", null, arrow("arch-arrow"), arrow("arch-arrow-step")),
  );
}

/**
 * The room the map's overlays leave: how far each edge of the drawing is covered by the buttons,
 * the breadcrumb and the legend (read from the page as it is now, so a window of any size and an
 * opened legend both count). Overlays sit in corners, so each covers the full edge it hangs from.
 */
function freeArea(diagram) {
  const outer = diagram.getBoundingClientRect();
  const cover = { top: 0, bottom: 0 };
  for (const overlay of diagram.querySelectorAll(
    ".diagram-tools, .diagram-zoom, .react-flow__controls, .legend, .crumbs",
  )) {
    if (!overlay.checkVisibility()) continue;
    const r = overlay.getBoundingClientRect();
    if (r.top + r.height / 2 < outer.top + outer.height / 2)
      cover.top = Math.max(cover.top, r.bottom - outer.top);
    else cover.bottom = Math.max(cover.bottom, outer.bottom - r.top);
  }
  const top = cover.top + FIT_PAD;
  return {
    x: 0,
    y: top,
    width: outer.width,
    height: Math.max(1, outer.height - top - cover.bottom - FIT_PAD),
  };
}

/**
 * Fit the whole level in the free area (Fit button), or, when that would drop below a readable
 * zoom (`readable: true`), open at READABLE_ZOOM showing the start of the level: on each axis the
 * layout is centered if it fits and otherwise starts at the free area's edge; when `focus` (the first
 * box of the numbered path) isn't then visible, it moves to bring `focus` to the leading edge, never
 * past the layout's far end. A page with no numbered path opens at its top-left. On a phone the
 * opening view fits the whole level, below READABLE_ZOOM if it must: a readable crop of a screen
 * that narrow shows a box or two and hides that the map goes on.
 */
function fitLevel(flow, bounds, diagram, options = {}) {
  const free = diagram && freeArea(diagram);
  if (!bounds || !free?.width) return;
  const { readable = false, focus = null, ...viewportOptions } = options;
  const fit = fitZoom(bounds, free);
  if (readable && fit < READABLE_ZOOM && !matchMedia(PHONE).matches) {
    const zoom = READABLE_ZOOM;
    const offset = (start, end, freeStart, freeSize, focusStart, focusSize) => {
      if ((end - start) * zoom <= freeSize - 2 * FIT_PAD)
        return freeStart + (freeSize - (end - start) * zoom) / 2 - start * zoom;
      const fromStart = freeStart + FIT_PAD - start * zoom;
      if (
        focusStart == null ||
        (focusStart + focusSize) * zoom + fromStart <= freeStart + freeSize - FIT_PAD
      )
        return fromStart;
      // Bring the focus in, but never past the layout's far end (step 1 sits there on RL/BT pages).
      const toEnd = freeStart + freeSize - FIT_PAD - end * zoom;
      return Math.max(freeStart + FIT_PAD - focusStart * zoom, toEnd);
    };
    const x = offset(bounds.x0, bounds.x1, free.x, free.width, focus?.x, focus?.w);
    const y = offset(bounds.y0, bounds.y1, free.y, free.height, focus?.y, focus?.h);
    flow.setViewport({ x, y, zoom }, viewportOptions);
    return;
  }
  const zoom = Math.min(fit, MAX_FIT_ZOOM);
  const [w, hgt] = [(bounds.x1 - bounds.x0) * zoom, (bounds.y1 - bounds.y0) * zoom];
  const x = free.x + (free.width - w) / 2;
  const y = free.y + (free.height - hgt) / 2;
  flow.setViewport({ x: x - bounds.x0 * zoom, y: y - bounds.y0 * zoom, zoom }, viewportOptions);
}

/**
 * Publish as `--map-fit-height` on the workspace the height the map's row needs to show the level
 * at the zoom its width allows (on a phone the width fit; elsewhere no smaller than READABLE_ZOOM,
 * as fitLevel opens it), so a short level doesn't sit in a tall empty frame. The starter's CSS caps
 * it; a level taller than the cap opens fitted whole on a phone and cropped elsewhere (fitLevel).
 * Call before fitLevel: the fit reads the resized area.
 */
function publishFitHeight(bounds, diagram) {
  const host = diagram.closest(".map-workspace");
  if (!host) return;
  if (!bounds) {
    host.style.removeProperty("--map-fit-height");
    return;
  }
  const free = freeArea(diagram);
  const chrome = diagram.getBoundingClientRect().height - free.height;
  const widthFit = (free.width - 2 * FIT_PAD) / Math.max(1, bounds.x1 - bounds.x0);
  const floor = matchMedia(PHONE).matches ? MIN_ZOOM : READABLE_ZOOM;
  const zoom = Math.max(floor, Math.min(MAX_FIT_ZOOM, widthFit));
  const height = chrome + (bounds.y1 - bounds.y0) * zoom + 2 * FIT_PAD;
  host.style.setProperty("--map-fit-height", `${Math.ceil(height)}px`);
}

function zoomToRect(flow, rect, area, zoom = 1.35, options = {}) {
  if (!rect || !area.width) return;
  flow.setViewport(
    {
      x: area.width / 2 - (rect.x + rect.w / 2) * zoom,
      y: area.height / 2 - (rect.y + rect.h / 2) * zoom,
      zoom,
    },
    options,
  );
}

function icon(d) {
  return h(
    "svg",
    {
      viewBox: "0 0 24 24",
      width: 15,
      height: 15,
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.85,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
    },
    h("path", { d }),
  );
}

function Flow({
  page,
  layoutKey,
  markerPrefix,
  selectedId,
  onChoose,
  labelSize,
  titleWidth,
  diagram,
  transition,
  arrangement,
  fullscreen,
  panelToggle,
}) {
  const { nodes: sourceNodes, frames = [], edges: sourceEdges, noteLinks } = page.mermaid;
  const flow = RF.useReactFlow();
  // The legend's "Save layout" / "Copy box positions" reads the boxes where they are now.
  arrangement.current = () =>
    new Map(
      flow
        .getNodes()
        .filter((n) => n.type !== "frame")
        .map((n) => [n.id, n.position]),
    );
  const initial = useMemo(
    () => [
      ...frames.map((frame) => ({
        id: `frame:${frame.id}`,
        type: "frame",
        position: { x: 0, y: 0 },
        data: { id: frame.id, label: frame.label, nodes: frame.nodes },
        draggable: false,
        selectable: false,
        focusable: false,
        style: { visibility: "hidden" },
      })),
      ...sourceNodes.map((node) => ({
        id: node.id,
        type: node.kind === "note" ? "note" : "box",
        position: { x: 0, y: 0 },
        data: {
          node,
          opens: Boolean(
            page.sections.find((s) => s.id === node.id)?.items.some((it) => it.key === "Opens"),
          ),
        },
        style: { visibility: "hidden" },
      })),
    ],
    [sourceNodes, frames],
  );
  const [nodes, setNodes, onNodesChange] = RF.useNodesState(initial);
  const area = RF.useStore(
    (state) => ({ width: state.width, height: state.height }),
    (a, b) => a.width === b.width && a.height === b.height,
  );
  const measured = RF.useNodesInitialized();
  // Laid out once on mount and per Reset; drags and resizes never re-run layout.
  const [placement, setPlacement] = useState({ laid: -1, reset: 0 });
  const [layoutError, setLayoutError] = useState(null);
  const laidOut = placement.laid === placement.reset;
  const areaNow = useRef(area);
  areaNow.current = area;

  useEffect(() => {
    if (!measured || laidOut) return;
    let cancelled = false;
    setLayoutError(null);
    const sizes = new Map(flow.getNodes().map((n) => [n.id, n.measured]));
    const authored = new Map(page.mermaid.positions.map(({ id, x, y }) => [id, { x, y }]));
    const saved = savedLayout(layoutKey);
    const useSaved = sourceNodes.every(
      (n) => Number.isFinite(saved[n.id]?.x) && Number.isFinite(saved[n.id]?.y),
    );
    layoutLevel({
      nodes: sourceNodes,
      frames,
      edges: sourceEdges,
      noteLinks,
      direction: page.mermaid.direction,
      sizes,
      labelSize,
      authored,
    })
      .then(({ positions, frames: layoutFrames }) => {
        if (cancelled) return;
        setNodes((current) =>
          current.map((n) => {
            if (n.type === "frame") {
              const frame = layoutFrames.get(n.data.id);
              return {
                ...n,
                position: frame ? { x: frame.x, y: frame.y } : n.position,
                style: frame ? { width: frame.w, height: frame.h } : {},
              };
            }
            return {
              ...n,
              position: useSaved ? saved[n.id] : positions.get(n.id),
              style: {},
            };
          }),
        );
        setPlacement((p) => ({ ...p, laid: p.reset }));
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Atlas layout failed:", error);
        setLayoutError(error?.message || "Could not lay out this diagram.");
      });
    return () => {
      cancelled = true;
    };
  }, [
    measured,
    laidOut,
    flow,
    page,
    sourceNodes,
    frames,
    sourceEdges,
    noteLinks,
    layoutKey,
    setNodes,
    labelSize,
  ]);

  const linked = useMemo(() => {
    const ids = new Set();
    for (const e of sourceEdges)
      if (e.from === selectedId || e.to === selectedId) ids.add(e.from).add(e.to);
    for (const l of noteLinks)
      if (l.from === selectedId || l.to === selectedId) ids.add(l.from).add(l.to);
    return ids;
  }, [sourceEdges, noteLinks, selectedId]);

  const touches = (e) => selectedId !== null && (e.from === selectedId || e.to === selectedId);
  const rects = useMemo(
    () =>
      laidOut &&
      new Map(
        nodes
          .filter((n) => n.type !== "frame")
          .map((n) => [
            n.id,
            { x: n.position.x, y: n.position.y, w: n.measured.width, h: n.measured.height },
          ]),
      ),
    [laidOut, nodes],
  );
  const frameRects = useMemo(() => {
    if (!laidOut || !rects) return new Map();
    const notes = new Set(
      sourceNodes.filter((node) => node.kind === "note").map((node) => node.id),
    );
    return frameShapes(frames, rects, titleWidth, notes);
  }, [laidOut, frames, rects, sourceNodes, titleWidth]);
  // One routing serves every selection: choosing a box changes which labels show, never where arrows run.
  const routes = useMemo(
    () =>
      rects && routeLevel({ rects, frames: frameRects, edges: sourceEdges, noteLinks, labelSize }),
    [rects, frameRects, sourceEdges, noteLinks, labelSize],
  );
  const bounds = useRef(null);
  bounds.current = routes?.bounds;
  const rectsNow = useRef(rects);
  rectsNow.current = rects;

  useEffect(() => {
    if (!laidOut) return;
    let timer;
    const firstStep = sourceEdges.filter((e) => e.step !== null).sort((a, b) => a.step - b.step)[0];
    const focus = firstStep ? (rectsNow.current?.get(firstStep.from) ?? null) : null;
    const frame = requestAnimationFrame(() => {
      publishFitHeight(bounds.current, diagram);
      const area = areaNow.current;
      const transitionRect = transition?.box && rectsNow.current?.get(transition.box);
      if (
        transitionRect &&
        transition.direction === "up" &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        zoomToRect(flow, transitionRect, area, 1.45);
        timer = setTimeout(
          () => fitLevel(flow, bounds.current, diagram, { duration: 420, readable: true, focus }),
          80,
        );
        return;
      }
      if (
        transition?.direction === "down" &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        zoomToRect(
          flow,
          transitionRect ?? {
            x: bounds.current.x0,
            y: bounds.current.y0,
            w: bounds.current.x1 - bounds.current.x0,
            h: bounds.current.y1 - bounds.current.y0,
          },
          area,
          transitionRect ? 1.45 : 1.5,
        );
        timer = setTimeout(
          () => fitLevel(flow, bounds.current, diagram, { duration: 420, readable: true, focus }),
          80,
        );
        return;
      }
      fitLevel(flow, bounds.current, diagram, { readable: true, focus });
    });
    return () => {
      cancelAnimationFrame(frame);
      if (timer) clearTimeout(timer);
    };
  }, [laidOut, placement.reset, sourceEdges, flow, diagram]);

  // The fit height and opening zoom differ on a phone, so crossing that width (a rotated phone, a
  // narrowed window) sizes and fits the level again. Other resizes keep the reader's view. A resize
  // observer, not the media query's change event: that fires before the page has laid the frame out
  // at the new width.
  useEffect(() => {
    if (!laidOut) return;
    let phone = matchMedia(PHONE).matches;
    const observer = new ResizeObserver(() => {
      if (matchMedia(PHONE).matches === phone) return;
      phone = !phone;
      publishFitHeight(bounds.current, diagram);
      fitLevel(flow, bounds.current, diagram, { readable: true });
    });
    observer.observe(diagram);
    return () => observer.disconnect();
  }, [laidOut, flow, diagram]);

  const renderedNodes = useMemo(
    () =>
      nodes.map((node) => {
        if (node.type !== "frame") return node;
        const frame = frameRects.get(node.data.id);
        return frame
          ? {
              ...node,
              position: { x: frame.x, y: frame.y },
              data: {
                ...node.data,
                fractured: frame.fractured,
                members: frame.members,
                title: { x: frame.title.x - frame.x, y: frame.title.y - frame.y },
              },
              style: { width: frame.w, height: frame.h },
            }
          : node;
      }),
    [nodes, frameRects],
  );

  useEffect(() => {
    const cleanFrames = () =>
      diagram.querySelectorAll(".react-flow__node-frame").forEach((node) => {
        node.tabIndex = -1;
        node.setAttribute("aria-hidden", "true");
      });
    const frame = requestAnimationFrame(cleanFrames);
    return () => cancelAnimationFrame(frame);
  }, [renderedNodes, diagram]);

  const edges = useMemo(
    () => [
      ...sourceEdges.map((edge, i) => {
        const step = edge.step !== null;
        const marker = `${markerPrefix}-${step ? "arch-arrow-step" : "arch-arrow"}`;
        return {
          id: `e${i}`,
          type: "arrow",
          source: edge.from,
          target: edge.to,
          data: {
            route: routes && {
              ...routes.arrows[i],
              label: selectedId === null || touches(edge) ? routes.arrows[i].label : null,
            },
            text: edge.label,
            labelClass: `arrow-label ${step ? "is-step" : ""}`,
          },
          className: [
            "edge",
            step ? "is-step" : "",
            edge.handedIn ? "is-handed-in" : "",
            touches(edge) ? "is-lit" : "",
            selectedId !== null && !touches(edge) ? "is-faded" : "",
          ].join(" "),
          markerEnd: marker,
          markerStart: edge.both ? marker : undefined,
          focusable: false,
          selectable: false,
        };
      }),
      ...noteLinks.map((l, i) => ({
        id: `n${i}`,
        type: "arrow",
        source: l.from,
        target: l.to,
        data: { route: routes && { d: routes.links[i].d, label: null } },
        className: `edge note-link ${selectedId !== null && !linked.has(l.from) && !linked.has(l.to) ? "is-faded" : ""}`,
        focusable: false,
        selectable: false,
      })),
    ],
    [sourceEdges, noteLinks, selectedId, linked, routes],
  );

  const reset = () => {
    saveLayout(layoutKey, null);
    setLayoutError(null);
    setPlacement((p) => ({ ...p, reset: p.reset + 1 }));
  };

  return h(
    Selection.Provider,
    { value: { selectedId, linked } },
    h(
      RF.ReactFlow,
      {
        nodes: renderedNodes,
        edges,
        nodeTypes,
        edgeTypes,
        onNodesChange,
        onNodeClick: (_, node) => node.type === "box" && onChoose(node.id),
        onNodeDragStop: () =>
          saveLayout(
            layoutKey,
            Object.fromEntries(
              flow
                .getNodes()
                .filter((n) => n.type !== "frame")
                .map((n) => [n.id, n.position]),
            ),
          ),
        onPaneClick: () => onChoose(null),
        nodesDraggable: true,
        nodesConnectable: false,
        elementsSelectable: false,
        minZoom: MIN_ZOOM,
        maxZoom: 2,
        proOptions: { hideAttribution: true },
        "aria-label": `${page.title} diagram`,
      },
      h(RF.Background, { variant: RF.BackgroundVariant.Dots, gap: 20, size: 1 }),
      layoutError && h("div", { className: "diagram-error", role: "alert" }, layoutError),
      h(
        RF.Panel,
        { position: "bottom-right", className: "diagram-zoom" },
        h(
          "button",
          {
            type: "button",
            className: "icon-button",
            onClick: () => flow.zoomIn({ duration: 180 }),
            "aria-label": "Zoom in",
            title: "Zoom in",
          },
          icon("M12 5v14M5 12h14"),
        ),
        h(
          "button",
          {
            type: "button",
            className: "icon-button",
            onClick: () => flow.zoomOut({ duration: 180 }),
            "aria-label": "Zoom out",
            title: "Zoom out",
          },
          icon("M5 12h14"),
        ),
      ),
      h(
        RF.Panel,
        { position: "top-right", className: "diagram-tools" },
        h(
          "button",
          {
            type: "button",
            className: "icon-button",
            onClick: () => fitLevel(flow, bounds.current, diagram),
            "aria-label": "Fit to view",
            title: "Fit to view",
          },
          icon(
            "M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2",
          ),
        ),
        h(
          "button",
          {
            type: "button",
            className: "icon-button",
            onClick: reset,
            "aria-label": "Reset layout",
            title: "Reset box positions",
          },
          icon("M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"),
        ),
        fullscreen &&
          h(
            "button",
            {
              type: "button",
              className: "icon-button",
              onClick: fullscreen.toggle,
              "data-atlas-fullscreen": "",
              "aria-pressed": String(Boolean(fullscreen.active)),
              "aria-label": fullscreen.active ? "Exit full screen" : "Full screen",
              title: fullscreen.active ? "Exit full screen (Esc)" : "Full screen",
            },
            fullscreen.active
              ? icon("M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7")
              : icon("M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"),
          ),
        panelToggle &&
          h(
            "button",
            {
              type: "button",
              className: "icon-button",
              onClick: panelToggle.toggle,
              "aria-pressed": String(Boolean(panelToggle.open)),
              "aria-label": panelToggle.open ? "Hide details" : "Show details",
              title: panelToggle.open ? "Hide details" : "Show details",
            },
            icon(
              "M18 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3ZM15 3v18",
            ),
          ),
      ),
    ),
  );
}

/**
 * Mounts the map of `page` (parsed, at repo `path`) into `host`. `nav.go(hash)` opens another
 * route; `nav.replace(hash)` changes the address without a history entry. Returns { select(id), dispose() }.
 */
function createMap(
  host,
  { page, path = "", nav, screens, transition, crumbs, fullscreen, env = {} },
) {
  const el = env.el ?? domEl;
  const resolveRoute =
    env.route ?? ((_from, href) => ({ href, external: /^https?:\/\//i.test(href) }));
  const storageKey = env.storageKey ?? ((name) => `atlas-map:${location.pathname}:${name}`);
  const adjustablePanel =
    env.adjustablePanel ??
    ((targetHost, targetPanel) =>
      createAdjustablePanel(targetHost, targetPanel, { maxWidth: 720, minHostWidth: 720 }));
  const showPanel = env.showPanel ?? (() => setPanelOpen(true));

  const markerPrefix = `atlas-m${++nextMapId}`;
  const layoutKey = `${storageKey("layout-v2")}:${path || page.title || markerPrefix}`;
  let selected = null;
  const canvas = el("div", { class: "canvas" });
  const diagram = el("div", { class: "diagram" });
  const panel = createMapPanel({ page, path, nav, screens, env, resolveRoute, choose });
  canvas.append(diagram);
  host.replaceChildren(canvas, panel.element);
  const disposePanel = adjustablePanel(host, panel.element);

  const flowHost = el("div", { class: "flow" });
  const arrangement = { current: null };
  const legend = createLegend({
    el,
    page,
    positionsNow: () => arrangement.current?.(),
    savePositions:
      typeof env.savePositions === "function" && path
        ? async (positions) => {
            await env.savePositions(path, positions);
            saveLayout(layoutKey, null);
          }
        : null,
  });
  diagram.append(...[flowHost, crumbs, legend].filter(Boolean));
  const root = globalThis.ReactDOM.createRoot(flowHost);
  const labelSize = labelMeasurer(el);
  const titleWidth = titleMeasurer(el);
  let fsState = fullscreen
    ? { active: Boolean(fullscreen.active), toggle: fullscreen.toggle }
    : null;
  let panelOpen = env.panelOpen !== false;
  host.classList.toggle("is-panel-hidden", !panelOpen);
  const setPanelOpen = (next) => {
    next = Boolean(next);
    if (panelOpen === next) return;
    panelOpen = next;
    host.classList.toggle("is-panel-hidden", !panelOpen);
    drawn();
  };
  // A host with its own panel (the viewer) hands in its toggle; a starter's panel is the map's own.
  const panelToggle =
    env.panelToggle === false
      ? null
      : env.panelToggle
        ? {
            get open() {
              return env.panelToggle.open;
            },
            toggle: () => {
              env.panelToggle.toggle();
              drawn();
            },
          }
        : {
            get open() {
              return panelOpen;
            },
            toggle: () => setPanelOpen(!panelOpen),
          };
  const drawn = () => {
    root.render(
      h(
        RF.ReactFlowProvider,
        null,
        h(Markers, { prefix: markerPrefix }),
        h(Flow, {
          page,
          layoutKey,
          markerPrefix,
          selectedId: selected,
          onChoose: choose,
          labelSize,
          titleWidth,
          diagram,
          transition,
          arrangement,
          fullscreen: fsState,
          panelToggle,
        }),
      ),
    );
  };

  /** A click on a box: a box with Opens goes to that page, any other box is selected (and put in the address). */
  function choose(id) {
    const opens = id && opensOf(id);
    if (opens && nav?.go) return nav.go(opens, { transition: { direction: "down", box: id } });
    nav?.replace?.(
      id ? `${location.hash.split("/")[0]}/${encodeURIComponent(id)}` : location.hash.split("/")[0],
    );
    if (id) showPanel();
    select(id);
  }

  function opensOf(id) {
    const section = page.sections.find((s) => s.id === id);
    const raw = item(section, "Opens")?.value ?? "";
    if (!raw) return null;
    const link = linksOf(raw)[0];
    if (link) return resolveRoute(path, link.href)?.href ?? link.href;
    return raw.trim() || null;
  }

  function select(id) {
    selected = id;
    drawn();
    panel.select(id);
  }

  drawn();
  select(null);

  return {
    select(id) {
      if (id !== selected) select(id);
    },
    setFullscreen(active) {
      if (!fsState) return;
      fsState = { ...fsState, active: Boolean(active) };
      drawn();
    },
    setPanelOpen,
    dispose() {
      disposePanel();
      root.unmount();
    },
  };
}

  __exports.createMap = createMap;
  __exports.createFullscreen = createFullscreen;

  },
  "./mount-maps.js"(__exports, __require) {
/* Starter-only map mounting: parses inline <script type="text/atlas-map"> blocks and owns drill-down. */
const { createFullscreen, createMap } = __require("./map.js");
const { parsePage } = __require("./pages.js");
/**
 * Parses one `<script type="text/atlas-map">` into { id, title, caption, page }. A line the map
 * format rejects (an arrow without a quoted label, say) is left out of the drawing, so each one
 * is named in the console with its line.
 */
function parseMapScript(script) {
  const id = script.dataset.id;
  const title = script.dataset.title || id;
  const caption = script.dataset.caption || "";
  const raw = script.textContent.trim();
  const heading = raw.startsWith("# ") ? "" : `# ${title}\n\n${caption ? `${caption}\n\n` : ""}`;
  const page = parsePage(heading + raw);
  if (page.problems.length) {
    // Number lines from the map's own first line, not the heading added above it.
    const added = heading.split("\n").length - 1;
    const lines = page.problems
      .map((p) => `  line ${p.line - added} of the map: ${p.message}`)
      .join("\n");
    console.warn(`Map "${id}" left out what it couldn't read:\n${lines}`);
  }
  return { id, title: page.title || title, caption, page };
}

/** Parses every `<script type="text/atlas-map">` under `root` into a Map of id -> parseMapScript's entry. */
function parseMapScripts(root = document) {
  const pages = new Map();
  for (const script of root.querySelectorAll('script[type="text/atlas-map"]')) {
    if (script.dataset.id) pages.set(script.dataset.id, parseMapScript(script));
  }
  return pages;
}

/**
 * Mounts an interactive map host into `host` over `pages` (Map or plain object of id -> { title?, page }),
 * owning the drill-down trail, overlay breadcrumbs, parent-box lookup for zoom-out transitions,
 * single-active full screen with focus return, and Esc handling.
 */
function mountMaps(host, pages, rootId, options = {}) {
  const pageMap = pages instanceof Map ? pages : new Map(Object.entries(pages ?? {}));
  const pageEntry = (id) => {
    const entry = pageMap.get(id);
    return entry?.page ? entry : null;
  };
  if (!host) return null;
  if (rootId && !pageEntry(rootId) && !options.lazy) return null;

  let trail = rootId && pageEntry(rootId) ? [rootId] : [];
  let currentMap = null;
  let mounted = false;

  let fs = null;
  let ownsFullscreen = false;
  let unsubFs = null;

  if (options.fullscreen !== false) {
    if (options.fullscreen && typeof options.fullscreen.set === "function") {
      fs = options.fullscreen;
      unsubFs = fs.subscribe((next) => currentMap?.setFullscreen(next));
    } else {
      const target = options.fullscreenTarget ?? host.closest?.(".map-frame") ?? host;
      const bodyClass =
        options.fullscreenBodyClass === undefined
          ? "has-fullscreen-map"
          : options.fullscreenBodyClass;
      fs = createFullscreen({
        target,
        bodyClass,
        onChange(next) {
          currentMap?.setFullscreen(next);
        },
      });
      ownsFullscreen = true;
    }
  }

  function findParentBox(parentId, childId) {
    const parent = pageEntry(parentId)?.page;
    if (!parent) return null;
    const section = parent.sections.find((s) =>
      s.items.some((it) => it.key === "Opens" && it.value.trim() === childId),
    );
    return section?.id ?? null;
  }

  function pathTo(targetId) {
    if (!rootId || !pageEntry(rootId) || !pageEntry(targetId)) return null;
    if (targetId === rootId) return [rootId];
    const visited = new Set([rootId]);
    const queue = [[rootId]];
    while (queue.length) {
      const path = queue.shift();
      const page = pageEntry(path.at(-1))?.page;
      if (!page) continue;
      for (const s of page.sections) {
        const opens = s.items.find((it) => it.key === "Opens")?.value?.trim();
        if (!opens || !pageEntry(opens) || visited.has(opens)) continue;
        const next = [...path, opens];
        if (opens === targetId) return next;
        visited.add(opens);
        queue.push(next);
      }
    }
    return null;
  }

  function buildCrumbs() {
    if (options.crumbs === false || trail.length < 2) return null;
    const nav = document.createElement("nav");
    nav.className = "crumbs";
    nav.setAttribute("aria-label", "Map breadcrumb");
    trail.forEach((id, index) => {
      if (index > 0) {
        const sep = document.createElement("span");
        sep.setAttribute("aria-hidden", "true");
        sep.textContent = "›";
        nav.append(sep);
      }
      const label = pageEntry(id)?.title || id;
      if (index === trail.length - 1) {
        const span = document.createElement("span");
        span.setAttribute("aria-current", "page");
        span.textContent = label;
        nav.append(span);
      } else {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = label;
        btn.addEventListener("click", () => {
          const box = findParentBox(trail[index], trail[index + 1]);
          openTrail(trail.slice(0, index + 1), { direction: "up", box });
        });
        nav.append(btn);
      }
    });
    return nav;
  }

  function openTrail(nextTrail, transition, selectBoxId = null) {
    if (!nextTrail?.length) return;
    const currentId = nextTrail.at(-1);
    const entry = pageEntry(currentId);
    if (!entry) return;
    trail = [...nextTrail];
    currentMap?.dispose();
    const env = {
      openLabel: (id) => pageEntry(id)?.title ?? id,
      ...(options.panelOpen !== undefined ? { panelOpen: options.panelOpen } : {}),
      ...(typeof options.env === "function" ? options.env() : options.env),
    };
    currentMap = createMap(host, {
      page: entry.page,
      path: currentId,
      crumbs: buildCrumbs(),
      transition,
      fullscreen: fs
        ? {
            active: fs.active,
            toggle: () => fs.toggle(),
          }
        : null,
      nav: {
        go: (target, opts) => {
          if (options.onOpen?.(target, opts) === true) return;
          if (!pageEntry(target)) return;
          const idx = trail.indexOf(target);
          const next = idx >= 0 ? trail.slice(0, idx + 1) : [...trail, target];
          openTrail(next, opts?.transition);
        },
        replace: options.replace,
      },
      env,
    });
    mounted = true;
    if (selectBoxId) currentMap.select(selectBoxId);
    options.onNavigate?.([...trail], { transition, selectBoxId });
  }

  function open(targetId, { transition, selectBoxId = null, trail: explicitTrail } = {}) {
    const targetTrail =
      explicitTrail ?? pathTo(targetId) ?? (pageEntry(targetId) ? [targetId] : null);
    if (!targetTrail) return false;
    if (mounted && currentMap && trail.at(-1) === targetId && !transition) {
      currentMap.select(selectBoxId);
    } else {
      openTrail(targetTrail, transition, selectBoxId);
    }
    return true;
  }

  const api = {
    get currentId() {
      return trail.at(-1) ?? null;
    },
    get isFullscreen() {
      return Boolean(fs?.active);
    },
    findParentBox,
    owns: (id) => Boolean(pathTo(id)),
    open,
    openTrail,
    select(boxId) {
      currentMap?.select(boxId);
    },
    setFullscreen(next) {
      fs?.set(next);
    },
    setPanelOpen(next) {
      currentMap?.setPanelOpen(next);
    },
    ensureMounted() {
      if (!mounted) {
        if (trail.length) openTrail(trail);
      } else {
        requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
      }
    },
    unmountMap() {
      currentMap?.dispose();
      currentMap = null;
      mounted = false;
    },
    dispose() {
      unsubFs?.();
      unsubFs = null;
      if (ownsFullscreen) fs?.dispose();
      currentMap?.dispose();
      currentMap = null;
      mounted = false;
    },
  };

  if (!options.lazy && trail.length) openTrail(trail);
  return api;
}

  __exports.parseMapScript = parseMapScript;
  __exports.parseMapScripts = parseMapScripts;
  __exports.mountMaps = mountMaps;

  }
  };
  const __cache = new Map();
  function __require(id) {
    if (__cache.has(id)) return __cache.get(id);
    const fn = __modules[id];
    if (!fn) throw new Error("Unknown module: " + id);
    const exports = {};
    __cache.set(id, exports);
    fn(exports, __require);
    return exports;
  }
  const { copyText } = __require("./dom.js");
  const { createPalette } = __require("./palette.js");
  const { createMap, createFullscreen } = __require("./map.js");
  const { mountMaps, parseMapScripts } = __require("./mount-maps.js");
  const { parsePage, positionLines, NODE_KINDS } = __require("./pages.js");
  globalThis.AtlasMap = {
    copyText,
    createPalette,
    createMap,
    createFullscreen,
    mountMaps,
    parseMapScripts,
    parsePage,
    positionLines,
    NODE_KINDS,
  };
})();
