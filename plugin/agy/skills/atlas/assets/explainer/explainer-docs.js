/* Shared docs runtime for offline /atlas explainers.
 * Requires explainer-base.js (AtlasBase) and marked.min.js.
 * Exposes globalThis.AtlasDocs: parseMarkdown, stripMarkdown, enhanceProse, createToc. */
(() => {
  const ICON_COPY = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`;
  const ICON_CHECK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;

  function parseMarkdown(md) {
    if (globalThis.marked && typeof globalThis.marked.parse === "function") {
      return globalThis.marked.parse(md);
    }
    const div = document.createElement("div");
    div.textContent = md;
    return `<p>${div.innerHTML}</p>`;
  }

  function stripMarkdown(md) {
    return md
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/[*_~>|-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function enhanceProse(
    root,
    { headingHref = (id) => `#${id}`, wrapTables = true, copyCode = true, anchors = true } = {},
  ) {
    if (!root) return [];

    if (wrapTables) {
      for (const table of root.querySelectorAll("table")) {
        if (table.closest(".map-frame")) continue;
        if (table.parentElement?.classList.contains("table-wrap")) continue;
        const wrap = document.createElement("div");
        wrap.className = "table-wrap";
        table.replaceWith(wrap);
        wrap.append(table);
      }
    }

    if (copyCode) {
      for (const pre of root.querySelectorAll("pre")) {
        if (pre.closest(".map-frame")) continue;
        if (pre.parentElement?.classList.contains("code-block")) continue;
        const wrap = document.createElement("div");
        wrap.className = "code-block";
        pre.replaceWith(wrap);
        wrap.append(pre);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "copy-btn";
        btn.setAttribute("aria-label", "Copy code");
        btn.title = "Copy code";
        btn.innerHTML = ICON_COPY;

        let resetTimer = null;
        btn.addEventListener("click", async () => {
          const text = pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
          await globalThis.AtlasBase.copyText(text);
          btn.classList.add("is-copied");
          btn.setAttribute("aria-label", "Copied");
          btn.title = "Copied";
          btn.innerHTML = ICON_CHECK;
          clearTimeout(resetTimer);
          resetTimer = setTimeout(() => {
            btn.classList.remove("is-copied");
            btn.setAttribute("aria-label", "Copy code");
            btn.title = "Copy code";
            btn.innerHTML = ICON_COPY;
          }, 1600);
        });

        wrap.append(btn);
      }
    }

    const seen = new Set();
    const headings = [];
    for (const h of root.querySelectorAll("h2, h3")) {
      if (h.closest(".map-frame")) continue;
      const label = h.textContent.trim();
      const id = h.id || globalThis.AtlasBase.slugify(label, seen);
      h.id = id;
      if (anchors) {
        const anchor = document.createElement("a");
        anchor.className = "heading-anchor";
        anchor.href = headingHref(id);
        anchor.setAttribute("aria-label", `Link to ${label}`);
        anchor.textContent = "#";
        h.append(anchor);
      }
      headings.push({ id, label, level: h.tagName === "H3" ? 3 : 2, el: h });
    }
    return headings;
  }

  function createToc({ rail, nav, scrollContainer = null, rootMargin } = {}) {
    let observer = null;
    let scrollHandler = null;

    function dispose() {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (scrollHandler) {
        (scrollContainer ?? window).removeEventListener("scroll", scrollHandler);
        scrollHandler = null;
      }
    }

    function update(headings, { hrefFor = (h) => `#${h.id}`, onSelect } = {}) {
      dispose();
      if (!nav || !rail) return;
      if (!headings.length) {
        rail.hidden = true;
        nav.replaceChildren();
        return;
      }
      rail.hidden = false;

      const linksById = new Map();
      const frag = document.createDocumentFragment();
      for (const h of headings) {
        const a = document.createElement("a");
        a.className = `toc-link toc-level-${h.level}`;
        a.href = hrefFor(h);
        a.textContent = h.label;
        a.addEventListener("click", (e) => {
          if (onSelect) {
            onSelect(h, e);
          }
          setActive(h.id);
        });
        frag.append(a);
        linksById.set(h.id, a);
      }
      nav.replaceChildren(frag);

      let activeId = headings[0].id;
      function setActive(id) {
        if (!linksById.has(id)) return;
        activeId = id;
        for (const [key, link] of linksById) {
          const isCurrent = key === activeId;
          link.classList.toggle("is-active", isCurrent);
          if (isCurrent) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        }
      }
      setActive(headings[0].id);

      const visible = new Set();
      const margin = rootMargin ?? (scrollContainer ? "-16px 0px -65% 0px" : "-56px 0px -65% 0px");
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) visible.add(entry.target.id);
            else visible.delete(entry.target.id);
          }
          if (visible.size) {
            const first = headings.find((h) => visible.has(h.id));
            if (first) setActive(first.id);
          } else {
            const threshold = scrollContainer
              ? scrollContainer.getBoundingClientRect().top + 48
              : 96;
            let lastAbove = headings[0];
            for (const h of headings) {
              if (h.el.getBoundingClientRect().top <= threshold) lastAbove = h;
            }
            setActive(lastAbove.id);
          }
        },
        { root: scrollContainer, rootMargin: margin, threshold: 0 },
      );

      for (const h of headings) observer.observe(h.el);

      scrollHandler = () => {
        const atBottom = scrollContainer
          ? scrollContainer.scrollTop + scrollContainer.clientHeight >=
            scrollContainer.scrollHeight - 8
          : window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
        if (atBottom && headings.length) setActive(headings[headings.length - 1].id);
      };
      (scrollContainer ?? window).addEventListener("scroll", scrollHandler, { passive: true });
    }

    return { update, dispose };
  }

  globalThis.AtlasDocs = {
    parseMarkdown,
    stripMarkdown,
    enhanceProse,
    createToc,
  };
})();
