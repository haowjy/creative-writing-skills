/* Single-Document Markdown Reader glue.
 * Shared runtimes loaded before this file:
 *   assets/atlas-map.js       (AtlasMap)  — parseMapScripts, mountMaps
 *   assets/explainer-base.js  (AtlasBase) — initTheme, watchWideMaps, mountMapFrames
 *   assets/explainer-docs.js  (AtlasDocs) — parseMarkdown, enhanceProse, createToc */
(() => {
  const { initTheme, watchWideMaps, mountMapFrames } = globalThis.AtlasBase;
  const { parseMarkdown, enhanceProse, createToc } = globalThis.AtlasDocs;

  const topbarTitle = document.getElementById("topbarTitle");
  const scrollProgress = document.getElementById("scrollProgress");
  const docContent = document.getElementById("docContent");

  initTheme(document.getElementById("themeBtn"), "atlas-doc-theme");

  function updateScrollProgress() {
    if (!scrollProgress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    scrollProgress.style.width = `${pct.toFixed(2)}%`;
  }

  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", updateScrollProgress, { passive: true });
  watchWideMaps(docContent);

  const toc = createToc({
    rail: document.getElementById("tocRail"),
    nav: document.getElementById("tocNav"),
  });

  const mapPages = globalThis.AtlasMap?.parseMapScripts
    ? globalThis.AtlasMap.parseMapScripts()
    : new Map();

  const source = document.getElementById("doc-source");
  if (source && docContent) {
    docContent.innerHTML = parseMarkdown(source.textContent.trim());
    const h1Text = docContent.querySelector("h1")?.textContent?.trim();
    if (h1Text) {
      document.title = h1Text;
      if (topbarTitle) topbarTitle.textContent = h1Text;
    }
    const headings = enhanceProse(docContent);
    toc.update(headings);
    mountMapFrames(docContent, mapPages);
  }

  updateScrollProgress();
})();
