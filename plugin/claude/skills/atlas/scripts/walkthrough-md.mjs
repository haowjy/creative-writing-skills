import { readFileSync } from "node:fs";
import { escapeHtml as esc } from "./cli.mjs";

export const stepperHtml = readFileSync(new URL("../assets/walkthrough/stepper.html", import.meta.url), "utf8").trimEnd();

const ID = /^[\w-]+$/;
const frontmatterKeys = new Set(["title", "brand", "stamp", "screens", "extraCss"]);
const directive = /^(:{2,3})([a-z]+)(?:\s+(.+))?$/;
const heading = /^(#{1,3})\s+(.+)$/;
const listItem = /^(-|\d+\.)\s+(.+)$/;
const fail = (line, message) => { throw new Error(`Line ${line}: ${message}`); };
const hasContent = (tokens) => tokens.some(({ kind, value }) => kind !== "text" || value);
const required = (attrs, name, line) => {
  if (typeof attrs[name] !== "string" || !attrs[name].trim()) fail(line, `Expected ${name}=….`);
  return attrs[name];
};
const identifier = (attrs, line) => {
  const id = required(attrs, "id", line);
  if (!ID.test(id)) fail(line, "Use only letters, numbers, underscores and hyphens in an ID.");
  return id;
};

function attributes(source = "", line) {
  const attrs = Object.create(null);
  const attribute = /([a-z][\w-]*)(?:=(?:"((?:[^"\\]|\\["\\])*)"|'((?:[^'\\]|\\['\\])*)'|([^\s"']+)))?(?:\s+|$)/iy;
  while (attribute.lastIndex < source.length) {
    const match = attribute.exec(source);
    if (!match) fail(line, `Invalid attributes: ${source}`);
    const [, key, double, single, bare] = match;
    if (Object.hasOwn(attrs, key)) fail(line, `Duplicate attribute "${key}".`);
    attrs[key] = bare ?? (double ?? single)?.replace(/\\(["'\\])/g, "$1") ?? true;
  }
  return attrs;
}

function readFrontmatter(lines) {
  const fields = {};
  if (lines[0]?.trim() !== "---") return { fields, start: 0 };
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line === "---") return { fields, start: i + 1 };
    if (!line) continue;
    const match = /^([a-zA-Z]+):\s*(.*)$/.exec(line);
    if (!match || !frontmatterKeys.has(match[1])) fail(i + 1, "Expected a walkthrough frontmatter key: value.");
    const [, key, value] = match;
    const quoted = /^(["'])(.*)\1$/.exec(value);
    if (/^["']/.test(value) && !quoted) fail(i + 1, `Unclosed quote for "${key}".`);
    fields[key] = quoted ? quoted[2].replace(/\\(["'\\])/g, "$1") : value;
  }
  fail(1, "Unclosed frontmatter.");
}

// Group fenced text before looking for directives; their examples can contain literal colons.
function tokenize(lines, start) {
  const root = { children: [] };
  const stack = [root];
  for (let i = start; i < lines.length; i++) {
    const line = i + 1;
    const raw = lines[i];
    const value = raw.trim();
    const { children } = stack.at(-1);
    const fence = /^(`{3,}|~{3,})\s*(.*)$/.exec(value);
    const marker = directive.exec(value);
    if (fence) {
      const body = [];
      const close = new RegExp(`^${fence[1][0]}{${fence[1].length},}$`);
      while (++i < lines.length && !close.test(lines[i].trim())) body.push(lines[i]);
      if (i === lines.length) fail(line, "Unclosed code fence.");
      children.push({ kind: "fence", language: fence[2], value: body.join("\n"), line });
    } else if (value === ":::") {
      if (stack.length === 1) fail(line, "No directive to close.");
      stack.pop();
    } else if (marker) {
      const [, prefix, name, fields] = marker;
      const attrs = attributes(fields, line);
      if (prefix === ":::") {
        const block = { kind: "block", name, attrs, children: [], line };
        children.push(block);
        stack.push(block);
      } else children.push({ kind: "marker", name, attrs, line });
    } else children.push({ kind: "text", value, line });
  }
  if (stack.length > 1) {
    const { name, line } = stack.at(-1);
    fail(line, `Unclosed :::${name} directive.`);
  }
  return root.children;
}

function inline(source, links = true) {
  const parts = /\\([\\`*\[\]|!])|`([^`]+)`|!\[([^\]]*)\]\(((?:[^\s()]+|\([^\s()]*\))+)\)|\[([^\]]+)\]\(((?:[^\s()]+|\([^\s()]*\))+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let result = "";
  let cursor = 0;
  for (const match of source.matchAll(parts)) {
    const [raw, escaped, code, imgAlt, imgUrl, label, url, bold, italic] = match;
    result += esc(source.slice(cursor, match.index));
    cursor = match.index + raw.length;
    if (escaped) result += esc(escaped);
    else if (code) result += `<code>${esc(code)}</code>`;
    else if (imgUrl !== undefined) {
      if (!/^[^/?#]*:/.test(imgUrl) || /^(https?|data):/i.test(imgUrl)) {
        result += `<img src="${esc(imgUrl)}" alt="${esc(imgAlt)}" loading="lazy" style="display:block;max-width:100%;height:auto;border-radius:8px;border:1px solid var(--border)" />`;
      } else result += esc(imgAlt);
    } else if (label && links) {
      const text = inline(label, false);
      const evidence = /^evidence:([\w-]+)$/.exec(url);
      if (evidence) result += `<button type="button" class="jump" data-open-evidence="${evidence[1]}">${text}</button>`;
      else if (!/^[^/?#]*:/.test(url) || /^(https?|mailto):/i.test(url)) result += `<a href="${esc(url)}">${text}</a>`;
      else result += text;
    } else if (bold) result += `<strong>${inline(bold, links)}</strong>`;
    else if (italic) result += `<em>${inline(italic, links)}</em>`;
    else result += esc(raw);
  }
  return result + esc(source.slice(cursor));
}

function tableRow(value) {
  if (!value?.includes("|")) return null;
  const cells = [""];
  for (const [part] of value.matchAll(/\\.|\x60[^\x60]*\x60|[^|\\`]+|./g)) {
    if (part === "|") cells.push("");
    else cells[cells.length - 1] += part;
  }
  if (!cells[0]) cells.shift();
  if (!cells.at(-1)) cells.pop();
  return cells.map((cell) => cell.trim());
}

function tableAt(tokens, i) {
  const textAt = (index) => tokens[index]?.kind === "text" ? tokens[index].value : "";
  const labels = tableRow(textAt(i));
  if (!labels?.length) return null;
  const columns = tableRow(textAt(i + 1));
  if (columns?.length !== labels.length || !columns.every((column) => /^:?-{3,}:?$/.test(column))) return null;
  const alignment = columns.map((column) => column.endsWith(":") ? column.startsWith(":") ? "center" : "right" : "");
  const row = (cells, tag) => `<tr>${labels.map((_, i) => {
    const style = alignment[i] ? ` style="text-align:${alignment[i]}"` : "";
    return `<${tag}${style}>${inline(cells[i] ?? "")}</${tag}>`;
  }).join("")}</tr>`;
  let end = i + 2;
  const rows = [];
  for (let cells; (cells = tableRow(textAt(end))) && !heading.test(textAt(end)) && !listItem.test(textAt(end)); end++) {
    rows.push(row(cells, "td"));
  }
  return {
    end,
    html: `<div class="table-wrap"><table><thead>${row(labels, "th")}</thead><tbody>${rows.join("\n")}</tbody></table></div>`,
  };
}

function markdown(tokens, renderBlock) {
  const blocks = [];
  const textAt = (i) => tokens[i]?.kind === "text" ? tokens[i].value : "";
  for (let i = 0; i < tokens.length;) {
    const token = tokens[i];
    if (token.kind === "block") {
      blocks.push({ html: renderBlock(token) });
      i++;
    } else if (token.kind === "marker") fail(token.line, `Unexpected ::${token.name}.`);
    else if (token.kind === "fence") {
      blocks.push({ html: `<pre><code>${esc(token.value)}</code></pre>` });
      i++;
    } else if (!token.value) i++;
    else if (heading.test(token.value)) {
      const [, hashes, title] = heading.exec(token.value);
      const tag = `h${hashes.length}`;
      blocks.push({ tag, html: `<${tag}>${inline(title)}</${tag}>` });
      i++;
    } else if (listItem.test(token.value)) {
      const ordered = listItem.exec(token.value)[1] !== "-";
      const tag = ordered ? "ol" : "ul";
      const start = ordered ? parseInt(listItem.exec(token.value)[1], 10) : 1;
      const items = [];
      for (let item; (item = listItem.exec(textAt(i))) && (item[1] !== "-") === ordered; i++) {
        items.push(`<li>${inline(item[2])}</li>`);
      }
      blocks.push({ html: `<${tag}${start !== 1 ? ` start="${start}"` : ""}>${items.join("")}</${tag}>` });
    } else {
      const table = tableAt(tokens, i);
      if (table) {
        blocks.push({ html: table.html });
        i = table.end;
      } else {
        const lines = [token.value];
        while (textAt(++i) && !heading.test(textAt(i)) && !listItem.test(textAt(i)) && !tableAt(tokens, i)) {
          lines.push(textAt(i));
        }
        blocks.push({ tag: "p", html: `<p>${inline(lines.join(" "))}</p>` });
      }
    }
  }
  return blocks.map(({ html, tag }, i) => {
    if (tag === "h1") return `<div class="view-header">${html}${blocks[i + 1]?.tag === "p"
      ? blocks[i + 1].html.replace(/^<p>/, '<p class="lead">') : ""}</div>`;
    return tag === "p" && blocks[i - 1]?.tag === "h1" ? "" : html;
  }).filter(Boolean).join("\n");
}

function splitAt(tokens, starts) {
  const head = [];
  const groups = [];
  let body = head;
  for (const token of tokens) {
    if (starts(token)) {
      body = [];
      groups.push({ ...token, body });
    } else body.push(token);
  }
  return { head, groups };
}

const isMarker = (name) => (token) => token.kind === "marker" && token.name === name;
function entries(block, name) {
  const { head, groups } = splitAt(block.children, isMarker(name));
  if (hasContent(head) || !groups.length) fail(block.line, `Expected ::${name} entries in :::${block.name}.`);
  return groups;
}

const cue = /^-\s+(\d+:\d{2}(?:\.\d+)?)(?:\s*-\s*(\d+:\d{2}(?:\.\d+)?))?\s*\|\s*(.+)$/;
function seconds(value) {
  const [minutes, remainder] = value.split(":").map(Number);
  return minutes * 60 + remainder;
}

function mediaFields({ attrs, line }, body, allowImage = false) {
  const notes = [];
  const cues = [];
  const chapters = [];
  for (const token of body) {
    if (token.kind !== "text") fail(token.line, "Expected plain text or a video cue.");
    const match = cue.exec(token.value);
    if (!match) notes.push(token.value);
    else {
      const [, startAt, endAt, content] = match;
      const start = seconds(startAt);
      const end = endAt ? seconds(endAt) : undefined;
      const separator = content.indexOf("|");
      const text = (separator < 0 ? content : content.slice(separator + 1)).trim();
      if (end !== undefined && end <= start) fail(token.line, "A video cue must end after it starts.");
      if (separator >= 0) chapters.push({ time: start, label: content.slice(0, separator).trim() });
      cues.push({ start, end, text });
    }
  }
  const { shot, video, src, poster, micro } = attrs;
  if (!video && (poster || micro || cues.length)) fail(line, "Poster, micro and time cues require video=….");
  if ([shot, video, src].filter(Boolean).length > 1 || (!allowImage && src)) {
    fail(line, allowImage ? "Use one of shot, video or src." : "Use either shot or video.");
  }
  let media = {};
  if (shot) media = { type: "callout", shot: required(attrs, "shot", line) };
  if (src) media = { type: "image", src: required(attrs, "src", line) };
  if (video) {
    const videoData = { src: required(attrs, "video", line) };
    if (poster) videoData.poster = required(attrs, "poster", line);
    if (micro) videoData.micro = true;
    if (chapters.length) videoData.chapters = chapters.sort((a, b) => a.time - b.time);
    if (cues.length) {
      cues.sort((a, b) => a.start - b.start);
      videoData.captions = cues.map(({ start, end, text }, i) => ({
        start, end: end ?? (cues[i + 1]?.start > start ? cues[i + 1].start : start + 4), text,
      }));
    }
    media = { type: "video", video: videoData };
  }
  return { media, notes: notes.filter(Boolean).join(" ") };
}

function step(entry) {
  const { attrs, body, line } = entry;
  const { head, groups } = splitAt(body, isMarker("media"));
  const { media, notes: caption } = mediaFields(entry, head);
  const data = { title: required(attrs, "title", line), caption, ...media };
  if (attrs.link !== undefined) {
    const target = required(attrs, "link", line);
    data.diagramLink = attrs.linkLabel === undefined ? target : { target, label: required(attrs, "linkLabel", line) };
  }
  if (groups.length) {
    if (media.type) fail(line, "Put every shot or video in its own ::media entry when a step has multiple media.");
    data.media = groups.map((entry) => {
      const { media } = mediaFields(entry, entry.body);
      if (!media.type) fail(entry.line, "Expected shot=… or video=….");
      return entry.attrs.label === undefined ? media : { ...media, label: required(entry.attrs, "label", entry.line) };
    });
  }
  return data;
}

function evidence(entry) {
  const { attrs, body, line } = entry;
  const { media, notes: desc } = mediaFields(entry, body, true);
  if (!media.type) fail(line, "Expected shot=…, video=… or src=….");
  const title = required(attrs, "title", line);
  return {
    ...(attrs.id === undefined ? {} : { id: identifier(attrs, line) }),
    cat: required(attrs, "cat", line),
    tag: required(attrs, "tag", line),
    pill: attrs.pill === undefined ? "" : required(attrs, "pill", line),
    title, desc, ...media,
  };
}

function mapSpec({ attrs, children, line }) {
  const spec = Object.fromEntries(["title", "caption", "page"].filter((key) => attrs[key] !== undefined)
    .map((key) => [key, required(attrs, key, line)]));
  const opens = new Map();
  const sections = [];
  for (const child of children) {
    if (child.kind === "fence" && child.language === "mermaid" && spec.mermaid === undefined && !spec.page) {
      spec.mermaid = child.value;
    } else if (child.kind === "text") {
      const open = /^(?:-\s+)?opens:\s*([\w-]+)\s*=\s*([\w-]+)$/i.exec(child.value);
      if (open) opens.set(open[1], open[2]);
      else sections.push(child.value);
    } else fail(child.line, "Expected one inline Mermaid fence, opens: node=map or inspector text.");
  }
  if (opens.size) spec.opens = Object.fromEntries(opens);
  const inspectorMarkdown = sections.join("\n").trim();
  if (inspectorMarkdown) {
    if (spec.page) fail(line, "Write inspector sections in the linked map page.");
    spec.inspectorMarkdown = inspectorMarkdown;
  }
  if (!spec.page && spec.mermaid === undefined) fail(line, "Expected page=… or an inline Mermaid fence.");
  return spec;
}

function cards(block, render) {
  const isCard = ({ kind, value }) => kind === "text" && /^###\s+/.test(value);
  const { head, groups } = splitAt(block.children, isCard);
  if (hasContent(head) || !groups.length) fail(block.line, "Start each card with a ### heading.");
  return `<div class="grid-2">${groups.map(({ value, body, line }) => {
    let title = value.replace(/^###\s+/, "");
    const pill = /\s+(pill=(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\S+))$/.exec(title);
    if (pill) title = title.slice(0, pill.index);
    const tag = /\s+\[(highlight|decision)\]$/.exec(title);
    if (tag) title = title.slice(0, tag.index);
    const tone = tag?.[1] === "decision" ? "amber" : tag ? "accent" : "";
    const badge = pill ? `<p><span class="pill ${tone}">${esc(attributes(pill[1], line).pill)}</span></p>` : "";
    return `<div class="panel${tag ? ` ${tag[1]}` : ""}"><h3>${inline(title)}</h3>${badge}${render(body)}</div>`;
  }).join("\n")}</div>`;
}

function tabs(block, render, prefix) {
  const ids = new Set();
  const items = entries(block, "tab").map(({ attrs, body, line }, i) => {
    const id = identifier(attrs, line);
    if (ids.has(id)) fail(line, `Duplicate tab "${id}".`);
    ids.add(id);
    const label = required(attrs, "label", line);
    const pane = `sm-${prefix}-${id}`;
    const tab = `tab-${pane}`;
    return {
      button: `<button type="button" class="sm-tab" role="tab" id="${tab}" aria-controls="${pane}" data-sm="${pane.slice(3)}" aria-selected="${i === 0}">${esc(label)}</button>`,
      panel: `<div class="sm-pane" id="${pane}" role="tabpanel" aria-labelledby="${tab}"${i === 0 ? "" : " hidden"}>${render(body)}</div>`,
    };
  });
  return `<div class="sm-tabs" role="tablist" aria-label="Maps">${items.map(({ button }) => button).join("")}</div>\n${items.map(({ panel }) => panel).join("\n")}`;
}

export function parseWalkthroughMarkdown(source) {
  const lines = source.replace(/^\uFEFF/, "").split(/\r?\n/);
  const { fields: { extraCss, ...fields }, start } = readFrontmatter(lines);
  const tokens = tokenize(lines, start);
  const manifest = { ...fields, nav: [], steps: [], evidence: [] };
  const maps = new Map();
  let tabGroup = 0;
  const render = (tokens) => markdown(tokens, (block) => {
    const { name, attrs, line } = block;
    switch (name) {
      case "cards":
      case "compare": return cards(block, render);
      case "map": {
        const id = identifier(attrs, line);
        if (!/^[a-z0-9-]+$/.test(id)) fail(line, "Use lowercase letters, numbers and hyphens in a map ID.");
        if (maps.has(id)) fail(line, `Duplicate map "${id}".`);
        maps.set(id, mapSpec(block));
        return attrs.hidden ? "" : `<!-- MAP:${id} -->`;
      }
      case "tabs": return tabs(block, render, ++tabGroup);
      case "steps":
        if (manifest.steps.length) fail(line, "A walkthrough has one :::steps block.");
        manifest.steps = entries(block, "step").map(step);
        return stepperHtml;
      case "gallery": {
        if (manifest.evidence.length) fail(line, "A walkthrough has one :::gallery block.");
        const ids = new Set();
        manifest.evidence = entries(block, "item").map((entry) => {
          const item = evidence(entry);
          if (item.id === undefined) return item;
          if (ids.has(item.id)) fail(entry.line, `Duplicate evidence "${item.id}".`);
          ids.add(item.id);
          return item;
        });
        for (const item of manifest.evidence) {
          if (item.id !== undefined) continue;
          const base = item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "evidence";
          item.id = base;
          for (let n = 2; ids.has(item.id); n++) item.id = `${base}-${n}`;
          ids.add(item.id);
        }
        return '<div class="filter-bar" id="filterBar" role="group" aria-label="Filter evidence"></div>\n<div class="shot-grid" id="galleryGrid"></div>';
      }
      default: fail(line, `Unexpected :::${name}.`);
    }
  });

  const views = tokens.filter(({ kind, name }) => kind === "block" && name === "view");
  const section = (id, body) => `<section id="view-${id}" class="view">\n${render(body)}\n</section>`;
  const renderView = ({ attrs, children, line }) => {
    const id = identifier(attrs, line);
    if (manifest.nav.some(({ view }) => view === id)) fail(line, `Duplicate view "${id}".`);
    const nav = { view: id, label: required(attrs, "label", line) };
    if (attrs.count !== undefined) {
      if (attrs.count === "steps" || attrs.count === "evidence") nav.countKey = attrs.count;
      else if (/^\d+$/.test(String(attrs.count))) nav.count = Number(attrs.count);
      else fail(line, "Use count=steps, count=evidence or a number.");
    }
    manifest.nav.push(nav);
    return section(id, children);
  };
  if (views.length) {
    const outside = tokens.find(({ kind, name, value }) => kind === "text" ? value : name !== "view");
    if (outside) fail(outside.line, "Put content inside :::view blocks when using views.");
  }
  const viewsHtml = views.length ? views.map(renderView).join("\n") : section("overview", tokens);
  manifest.maps = Object.fromEntries(maps);
  return { manifest, viewsHtml, extraCss };
}
