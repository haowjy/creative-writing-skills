import { copyText, el as domEl } from "./dom.js";
import { boxLabelParts, item, linksOf, NODE_KINDS, pathsOf, positionLines } from "./pages.js";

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

export function createMapPanel({ page, path, nav, screens, env, resolveRoute, choose }) {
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

export function createLegend({ el, page, positionsNow, savePositions }) {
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
