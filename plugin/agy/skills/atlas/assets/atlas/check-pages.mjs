import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { estimateNodeSize, layoutPage } from "./js/layout.js";
import {
  item,
  JOURNEY_KEYS,
  linksOf,
  loadLevelPages,
  MAP_KEYS,
  NODE_KINDS,
  parsePage,
  pathsOf,
  resolveHref,
  resolveParticipant,
  resolveShot,
  slug,
  withoutFences,
} from "./js/pages.js";
import { pageRouteInput, routeArrows } from "./js/routes.js";

export function loadPages({ repo, read, pagesDir, dependenciesPage, journeysOn }) {
  const dir = (path) =>
    existsSync(join(repo, path))
      ? readdirSync(join(repo, path))
          .filter((f) => f.endsWith(".md"))
          .sort()
      : [];
  const levelFiles = dir(pagesDir).filter(
    (f) => !["README.md", "AGENTS.md", dependenciesPage].includes(f),
  );
  const flowFiles = journeysOn ? dir(`${pagesDir}/flows`).filter((f) => f !== "index.md") : [];
  const journeyFiles = journeysOn
    ? dir(`${pagesDir}/journeys`).filter((f) => f !== "index.md")
    : [];
  const hasFlows = flowFiles.length > 0;

  /** @type {Map<string, ReturnType<typeof parsePage>>} repo path → parsed page */
  const pages = new Map();
  const load = (path) => {
    const page = parsePage(read(path));
    pages.set(path, page);
    return page;
  };
  const levels = levelFiles.map((f) => ({
    file: f,
    path: `${pagesDir}/${f}`,
    page: load(`${pagesDir}/${f}`),
  }));
  const flows = flowFiles.map((f) => ({
    file: `flows/${f}`,
    path: `${pagesDir}/flows/${f}`,
    page: load(`${pagesDir}/flows/${f}`),
  }));
  const journeys = journeyFiles.map((f) => ({
    file: `journeys/${f}`,
    path: `${pagesDir}/journeys/${f}`,
    page: load(`${pagesDir}/journeys/${f}`),
  }));
  for (const extra of [
    "README.md",
    dependenciesPage,
    ...(journeysOn ? ["journeys/index.md"] : []),
    ...(hasFlows ? ["flows/index.md"] : []),
  ])
    if (extra) load(`${pagesDir}/${extra}`);
  return { pages, levels, flows, journeys };
}

export function checkPageLinks({ repo, read, pagesDir, pages, fail }) {
  const nameOf = (path) => path.slice(pagesDir.length + 1);
  for (const [path, page] of pages)
    for (const p of page.problems) fail(`${nameOf(path)}:${p.line}`, p.message);

  function headingIds(path) {
    const page = pages.get(path) ?? parsePage(read(path));
    const ids = new Set(page.sections.map((s) => s.id));
    for (const m of withoutFences(read(path)).matchAll(/^#{1,6} (.+)$/gm)) ids.add(slug(m[1]));
    return ids;
  }

  /** Checks one link from the page at `from`. */
  function checkLink(from, line, href) {
    const { path, fragment, url } = resolveHref(from, href);
    if (url) return;
    const where = `${nameOf(from)}:${line}`;
    if (path === null) return void fail(where, `link ${href} climbs out of the repository.`);
    if (!existsSync(join(repo, path)))
      return void fail(where, `link ${href} points at ${path}, which doesn't exist.`);
    if (fragment && path.endsWith(".md") && !headingIds(path).has(fragment))
      fail(where, `link ${href} has no #${fragment} in ${path}.`);
  }

  for (const path of pages.keys()) {
    withoutFences(read(path))
      .replace(/`[^`\n]*`/g, "")
      .split("\n")
      .forEach((text, i) => {
        for (const { href } of linksOf(text)) checkLink(path, i + 1, href);
      });
  }
}

export async function checkLevels({ repo, levels, dependenciesPage, fail }) {
  const isLevelPath = (path) => levels.some((level) => level.path === path);
  /** Every box on every page: { id, page, path, kind, paths, opens }. */
  const boxes = [];

  for (const { file, path, page } of levels) {
    if (!page.mermaid) {
      fail(file, "no mermaid block.");
      continue;
    }
    if (page.mermaid.type !== "flowchart") {
      if (page.mermaid.type)
        fail(`${file}:${page.mermaid.line}`, "a level page draws a flowchart.");
      continue;
    }
    const { nodes, frames = [], edges } = page.mermaid;
    const nodeIds = new Set();
    for (const n of nodes) {
      if (nodeIds.has(n.id)) fail(`${file}:${n.line}`, `box ${n.id} is declared twice.`);
      nodeIds.add(n.id);
      if (!NODE_KINDS.includes(n.kind))
        fail(`${file}:${n.line}`, `box ${n.id} has unknown kind ${n.kind}.`);
    }
    for (const p of page.mermaid.positions)
      if (!nodeIds.has(p.id))
        fail(`${file}:${p.line}`, `a position for ${p.id}, which is not a box on this page.`);
    const frameIds = new Set();
    for (const frame of frames) {
      if (frameIds.has(frame.id) || nodeIds.has(frame.id))
        fail(`${file}:${frame.line}`, `frame ${frame.id} conflicts with another box or frame.`);
      frameIds.add(frame.id);
      if (!frame.label.trim()) fail(`${file}:${frame.line}`, `frame ${frame.id} has no label.`);
      if (!frame.nodes.length) fail(`${file}:${frame.line}`, `frame ${frame.id} has no boxes.`);
      for (const id of frame.nodes) {
        const node = nodes.find((n) => n.id === id);
        if (!node)
          fail(
            `${file}:${frame.line}`,
            `frame ${frame.id} names ${id}, but no box with that id is declared.`,
          );
        else if (node.frame !== frame.id)
          fail(
            `${file}:${node.line}`,
            `box ${id} is listed in frame ${frame.id}, but its declaration is outside it.`,
          );
      }
    }
    for (const node of nodes)
      if (node.frame && !frameIds.has(node.frame))
        fail(`${file}:${node.line}`, `box ${node.id} is inside unknown frame ${node.frame}.`);
    const sectionIds = new Set();
    for (const s of page.sections) {
      if (sectionIds.has(s.id)) fail(`${file}:${s.line}`, `section ## ${s.id} appears twice.`);
      sectionIds.add(s.id);
      if (!nodeIds.has(s.id))
        fail(`${file}:${s.line}`, `section ## ${s.id} has no box in the diagram.`);
    }
    for (const n of nodes)
      if (n.kind !== "note" && !sectionIds.has(n.id))
        fail(`${file}:${n.line}`, `box ${n.id} has no ## ${n.id} section.`);
    const kindOf = new Map(nodes.map((n) => [n.id, n.kind]));
    for (const s of page.sections)
      if (kindOf.get(s.id) === "note")
        fail(`${file}:${s.line}`, `note ${s.id} takes no ## section.`);
    for (const l of page.mermaid.noteLinks) {
      for (const end of [l.from, l.to])
        if (!nodeIds.has(end))
          fail(
            `${file}:${l.line}`,
            `note link ${l.from} -.- ${l.to} names ${end}, which isn't a box.`,
          );
      if (
        nodeIds.has(l.from) &&
        nodeIds.has(l.to) &&
        (kindOf.get(l.from) === "note") === (kindOf.get(l.to) === "note")
      )
        fail(`${file}:${l.line}`, `note link ${l.from} -.- ${l.to} must join a note to a box.`);
    }
    for (const n of nodes)
      if (
        n.kind === "note" &&
        !page.mermaid.noteLinks.some((l) => l.from === n.id || l.to === n.id)
      )
        fail(`${file}:${n.line}`, `note ${n.id} links to nothing: add "${n.id} -.- <box>".`);
    for (const e of edges) {
      for (const end of [e.from, e.to])
        if (kindOf.get(end) === "note")
          fail(
            `${file}:${e.line}`,
            `arrow ${e.from} to ${e.to} touches note ${end}: a note joins a box only by "-.-".`,
          );
      for (const end of [e.from, e.to])
        if (!nodeIds.has(end))
          fail(`${file}:${e.line}`, `arrow ${e.from} to ${e.to} names ${end}, which isn't a box.`);
      const kind = /^(http|ws|sql|model|files|call|port|import): /.exec(e.label);
      if (kind)
        fail(
          `${file}:${e.line}`,
          `arrow ${e.from} to ${e.to} starts with "${kind[1]}:": arrows carry words, not kinds, and none says "import" (${dependenciesPage ?? "the dependencies page"} lists the broken rules).`,
        );
    }
    const steps = edges.filter((e) => e.step !== null);
    steps.forEach((e, i) => {
      if (e.step !== i + 1)
        fail(
          `${file}:${e.line}`,
          `the numbered arrows must run 1, 2, 3 in order; this one is ${e.step}, expected ${i + 1}.`,
        );
    });

    for (const s of page.sections) {
      const node = nodes.find((n) => n.id === s.id);
      if (!node || node.kind === "note") continue;
      const where = `${file}:${s.id}`;
      for (const it of s.items)
        if (!MAP_KEYS.includes(it.key))
          fail(
            `${file}:${it.line}`,
            `${s.id} has a list item that isn't one of ${MAP_KEYS.join(", ")}: ${it.key ?? it.value}`,
          );
      const kind = item(s, "Kind");
      if (!kind) fail(where, `no "Kind" item.`);
      else if (NODE_KINDS.includes(node.kind) && kind.value !== node.kind)
        fail(
          `${file}:${kind.line}`,
          `${s.id} says Kind: ${kind.value} but the diagram's class is ${node.kind}.`,
        );
      if (!s.paragraphs.length) fail(where, "no sub line (the first paragraph).");
      const paths = [];
      const opens = [];
      for (const it of s.items) {
        if (it.key === "Paths" && node.kind === "group")
          fail(
            `${file}:${it.line}`,
            `${s.id} is a group: it takes no Paths; its child page's boxes cover the code.`,
          );
        else if (it.key === "Paths") {
          for (const p of pathsOf(it.value)) {
            if (existsSync(join(repo, p))) paths.push(p);
            else fail(`${file}:${it.line}`, `${s.id} names ${p}, which doesn't exist.`);
          }
        }
        if (it.key === "Opens") {
          for (const l of linksOf(it.value)) {
            const target = resolveHref(path, l.href).path;
            if (target && !isLevelPath(target))
              fail(`${file}:${it.line}`, `${s.id} Opens ${l.href}, which isn't a level page.`);
            else if (target) opens.push(target);
          }
        }
      }
      if (node.kind === "group" && !item(s, "Opens"))
        fail(where, `a group box needs "Opens: [label](child.md)".`);
      if (node.kind === "context" && !item(s, "See"))
        fail(where, `a context box needs "See: [label](page.md#id)".`);
      boxes.push({ id: s.id, page: file, path, kind: node.kind, paths, opens });
    }

    // ---- Authored layout feedback ----
    const authoredPositions = page.mermaid.positions;
    const positionsValid =
      authoredPositions.length > 0 &&
      authoredPositions.every((p) => nodeIds.has(p.id)) &&
      edges.every((e) => nodeIds.has(e.from) && nodeIds.has(e.to)) &&
      page.mermaid.noteLinks.every((l) => nodeIds.has(l.from) && nodeIds.has(l.to));
    if (positionsValid) {
      const sizes = new Map(nodes.map((n) => [n.id, estimateNodeSize(n)]));
      const rectsOverlap = (a, b) =>
        a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
      for (let i = 0; i < authoredPositions.length; i++) {
        const a = authoredPositions[i];
        const sa = sizes.get(a.id);
        const ra = { x: a.x, y: a.y, w: sa.width, h: sa.height };
        for (let j = i + 1; j < authoredPositions.length; j++) {
          const b = authoredPositions[j];
          const sb = sizes.get(b.id);
          const rb = { x: b.x, y: b.y, w: sb.width, h: sb.height };
          if (rectsOverlap(ra, rb))
            fail(
              file,
              `boxes ${a.id} (${a.x}, ${a.y}, ${ra.w}x${ra.h}) and ${b.id} (${b.x}, ${b.y}, ${rb.w}x${rb.h}) overlap: move one of their \`%% at\` lines so they do not touch.`,
            );
        }
      }
      const laid = await layoutPage(page);
      const input = pageRouteInput(laid);
      const routed = routeArrows(input);
      for (const [i, route] of routed.arrows.entries()) {
        const arrow = input.arrows[i];
        if (!route.exact)
          fail(
            file,
            `arrow ${arrow.from} -> ${arrow.to} could not be routed cleanly on the authored layout: widen the gap around ${arrow.from} and ${arrow.to} in their \`%% at\` lines.`,
          );
        else if (arrow.label && !route.label)
          fail(
            file,
            `arrow ${arrow.from} -> ${arrow.to} has no room for its label on the authored layout: widen the gap between ${arrow.from} and ${arrow.to} in their \`%% at\` lines.`,
          );
      }
    }
  }
  return boxes;
}

export async function checkJourneys({
  repo,
  read,
  pagesDir,
  levels,
  journeys,
  flows,
  journeysOn,
  dependenciesPage,
  fail,
}) {
  const hasFlows = flows.length > 0;
  const indexLinks = journeysOn
    ? linksOf(read(`${pagesDir}/journeys/index.md`)).map(
        (l) => resolveHref(`${pagesDir}/journeys/index.md`, l.href).path,
      )
    : [];
  for (const j of journeys)
    if (!indexLinks.includes(j.path)) fail("journeys/index.md", `doesn't link ${j.file}.`);
  const readme = read(`${pagesDir}/README.md`);
  // The viewer's own loader, so both agree on which level pages exist and what opens them.
  const reachable = (
    await loadLevelPages(async (p) => (existsSync(join(repo, p)) ? read(p) : ""), pagesDir)
  ).levels;
  for (const l of levels)
    if (![...reachable.values()].some((r) => r.path === l.path))
      fail(l.file, "is neither listed in README.md's pages nor opened by a box's Opens.");
  for (const target of [
    hasFlows && "flows/index.md",
    dependenciesPage,
    journeysOn && "journeys/index.md",
  ].filter(Boolean))
    if (!linksOf(readme).some((l) => l.href === target))
      fail("README.md", `doesn't link ${target}.`);

  const traced = new Set();
  for (const { file, path, page } of journeys) {
    if (!page.sections.length) fail(file, "has no steps (## sections).");
    for (const s of page.sections) {
      for (const field of ["Does", "Sees"])
        if (!s.paragraphs.some((p) => p.startsWith(`${field}:`)))
          fail(`${file}:${s.id}`, `step has no "${field}:" paragraph.`);
      for (const it of s.items) {
        if (!JOURNEY_KEYS.includes(it.key))
          fail(
            `${file}:${it.line}`,
            `step "${s.id}" has a list item that isn't one of ${JOURNEY_KEYS.join(", ")}: ${it.key ?? it.value}`,
          );
        if (it.key !== "Map") continue;
        for (const l of linksOf(it.value)) {
          const target = resolveHref(path, l.href);
          const flow = flows.find((f) => f.path === target.path);
          if (flow) {
            traced.add(flow.path);
            continue;
          }
          const level = levels.find((lv) => lv.path === target.path);
          if (!level)
            fail(
              `${file}:${it.line}`,
              `step "${s.id}" Map link ${l.href} isn't a level page or a flow.`,
            );
          else if (
            !target.fragment ||
            !level.page.mermaid?.nodes.some((n) => n.id === target.fragment)
          )
            fail(`${file}:${it.line}`, `step "${s.id}" Map link ${l.href} must end in #<box id>.`);
        }
      }
    }
  }
  return traced;
}

export function checkScreens({ repo, read, shown, manifest, levels, journeys, levelNodes, fail }) {
  let screens = null;
  if (manifest) {
    const at = manifest;
    try {
      screens = JSON.parse(read(at));
    } catch (error) {
      fail(at, `doesn't read as JSON: ${error.message}`);
    }
    // With `serveSource: false` the viewer opens only the pages directory and `docs`: the manifest and its images must be there.
    if (!shown(at))
      fail(
        at,
        "isn't under the pages directory or matched by `docs`, so the viewer can't open it.",
      );
    for (const [name, shot] of Object.entries(screens ?? {})) {
      const where = `${at}: shot ${name}`;
      const number = (v) => Number.isFinite(v) && v >= 0;
      if (typeof shot.title !== "string" || !shot.title) fail(where, "has no title.");
      if (!number(shot.width) || !number(shot.height) || !shot.width || !shot.height)
        fail(where, "needs a width and a height in pixels.");
      const image = typeof shot.image === "string" ? resolveHref(at, shot.image).path : null;
      if (!image || !existsSync(join(repo, image)))
        fail(where, `image ${shot.image} doesn't exist beside the manifest.`);
      else if (!shown(image))
        fail(
          where,
          `image ${image} isn't under the pages directory or matched by \`docs\`, so the viewer can't show it.`,
        );
      const ids = new Set();
      for (const region of Array.isArray(shot.regions) ? shot.regions : []) {
        const here = `${where}, region ${region.id}`;
        if (!/^[a-z0-9-]+$/.test(region.id ?? ""))
          fail(here, "needs an id in lowercase and hyphens.");
        if (ids.has(region.id)) fail(here, "appears twice.");
        ids.add(region.id);
        if (typeof region.label !== "string" || !region.label) fail(here, "has no label.");
        if (![region.x, region.y, region.w, region.h].every(number) || !region.w || !region.h)
          fail(here, "needs x, y, w and h in pixels.");
        else if (region.x + region.w > shot.width || region.y + region.h > shot.height)
          fail(here, "reaches past the image.");
        if (region.code !== undefined && !existsSync(join(repo, region.code)))
          fail(here, `code ${region.code} doesn't exist.`);
        if (region.map !== undefined) {
          const [pageId, boxId, ...extra] = String(region.map).split("/");
          const level = levelNodes.find((l) => l.id === pageId);
          if (extra.length || !level)
            fail(here, `map ${region.map} isn't "<page>/<box>" on a level page.`);
          else if (!level.nodes.some((n) => n.id === boxId && n.kind !== "note"))
            fail(here, `map ${region.map}: ${pageId} has no box ${boxId}.`);
        }
      }
      if (!ids.size) fail(where, "has no regions.");
    }
  }
  const shotItems = [...levels, ...journeys].flatMap(({ file, page }) =>
    page.sections.flatMap((s) =>
      s.items.filter((it) => it.key === "Shot").map((it) => ({ file, s, it })),
    ),
  );
  for (const { file, s, it } of shotItems) {
    const where = `${file}:${it.line}`;
    if (!manifest) fail(where, `${s.id} has a Shot, and the config has no \`screens\` manifest.`);
    else if (screens) {
      const found = resolveShot(screens, it.value);
      if (found.error) fail(where, `${s.id} Shot: ${found.error}.`);
    }
  }
}

export function checkFlows({ read, pagesDir, flows, levelNodes, traced, fail }) {
  const hasFlows = flows.length > 0;
  const flowIndexLinks = hasFlows
    ? linksOf(read(`${pagesDir}/flows/index.md`)).map(
        (l) => resolveHref(`${pagesDir}/flows/index.md`, l.href).path,
      )
    : [];
  for (const f of flows) {
    if (!flowIndexLinks.includes(f.path)) fail("flows/index.md", `doesn't link ${f.file}.`);
    if (!traced.has(f.path))
      fail(
        f.file,
        "is not linked from any journey step's Map line, so the viewer can't reach it from Journeys.",
      );
    const m = f.page.mermaid;
    if (m?.type !== "sequence") fail(f.file, "has no sequenceDiagram.");
    for (const p of m?.participants ?? []) {
      const hit = resolveParticipant(levelNodes, p.id);
      if (hit.error) fail(`${f.file}:${p.line}`, hit.error);
    }
    if (!/^\d+\. /m.test(withoutFences(read(f.path))))
      fail(f.file, "has no numbered steps under the diagram.");
  }
}
