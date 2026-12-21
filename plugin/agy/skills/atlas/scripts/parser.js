const HTML_HINT_RE = /<(!doctype|html|head|body|script)\b/i;
const SCRIPT_MD_RE = /<script\b[^>]*\btype\s*=\s*["']text\/markdown["'][^>]*>([\s\S]*?)<\/script>/i;
const HTML_TITLE_RE = /<title\b[^>]*>([\s\S]*?)<\/title>/i;
const ID_RE = /^[a-zA-Z0-9_-]+$/;
const VALID_THEMES = new Set(["auto", "light", "dark"]);
const NODE_ATTR_KEYS = new Set(["img", "code", "href", "file", "card", "video", "opens", "in"]);
// Attributes an item may carry in a `{#id .kind key="value"}` block outside graphs.
const ITEM_ATTR_KEYS = new Set(["img", "video", "code", "href", "link", "file", "opens"]);
// `- Key: Value` lines; "http" keys are excluded so a bare `- https://...` bullet stays prose.
const FIELD_RE = /^[-*]\s+([A-Za-z0-9][A-Za-z0-9 /&_-]{0,32}?)\s*:\s+(.+)$/;
const RESERVED_FIELDS = new Set(["opens", "file", "link"]);
const VIEW_TYPES = new Set([
  "graph",
  "cards",
  "timeline",
  "stats",
  "shot",
  "compare",
  "chart",
  "mermaid",
  "mindmap",
]);
const TOC_LEVELS = { min: 2, max: 4 };

// CommonMark fences: a closing fence uses the opening character, is at least as long, and
// carries no info string, so "```js" inside a fence is content, not its end.
function openFence(trimmed) {
  return /^(`{3,}|~{3,})/.exec(trimmed)?.[1] ?? "";
}

function closesFence(trimmed, marker) {
  const m = /^(`{3,}|~{3,})\s*$/.exec(trimmed);
  return Boolean(m) && m[1][0] === marker[0] && m[1].length >= marker.length;
}

/**
 * Walks lines with CommonMark fence state. `fence` is "open" on an opening fence line,
 * "inside" within the fence, "close" on its closing line, and null outside any fence.
 */
function* scanLines(lines, startLine) {
  let marker = "";
  for (let idx = 0; idx < lines.length; idx++) {
    const raw = lines[idx];
    const trimmed = raw.trim();
    let fence = null;
    if (marker) {
      fence = closesFence(trimmed, marker) ? "close" : "inside";
      if (fence === "close") marker = "";
    } else if (openFence(trimmed)) {
      marker = openFence(trimmed);
      fence = "open";
    }
    yield { raw, trimmed, lineNo: startLine + idx, fence };
  }
}

function countNewlines(str) {
  let count = 0;
  for (let i = 0; i < str.length; i++) {
    if (str.charCodeAt(i) === 10) count++;
  }
  return count;
}

function unquote(str) {
  const s = str.trim();
  if (s.length >= 2 && ((s[0] === '"' && s.at(-1) === '"') || (s[0] === "'" && s.at(-1) === "'"))) {
    return s.slice(1, -1).replace(/\\n/g, "\n").replace(/\\"/g, '"').replace(/\\'/g, "'");
  }
  return s.replace(/\\n/g, "\n");
}

function unwrapValue(str) {
  return unquote(str).replace(/^`([^`]*)`$/, "$1");
}

const NAMED_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decodeEntities(str) {
  return str.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (m, code) => {
    if (code[0] === "#") {
      const n =
        code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? m;
  });
}

function stripTags(str) {
  return str.replace(/<[^>]*>/g, "");
}

// Markdown inline source to plain text: code spans keep their content verbatim, everything
// else loses images, link targets and HTML tags, matching what the rendered heading shows.
function markdownToPlain(md) {
  return md
    .split(/(`+[^`]*`+)/)
    .map((part, idx) => {
      if (idx % 2 === 1) return part.replace(/^`+|`+$/g, "");
      const text = part
        .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/(\*{1,3})(\S(?:.*?\S)?)\1/g, "$2")
        .replace(/(^|[^A-Za-z0-9])(_{1,3})(\S(?:.*?\S)?)\2(?=[^A-Za-z0-9]|$)/g, "$1$3");
      return decodeEntities(stripTags(text));
    })
    .join("");
}

export function slugify(text, seen) {
  const base =
    String(text)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "section";
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  return count === 0 ? base : `${base}-${count + 1}`;
}

const HEADING_ATTR_RE = /\s*\{#([a-zA-Z0-9_-]+)(?:\s[^{}]*)?\}\s*$/;

/**
 * The one heading-ID rule shared by the parser (Markdown source) and the runtime renderer
 * (marked's heading HTML), so TOC and outline links always match the DOM `id`s.
 * A trailing Pandoc `{#id}` wins; otherwise the plain text is slugified against `seen`.
 */
export function headingId(source, seen, { html = false } = {}) {
  const attr = HEADING_ATTR_RE.exec(source);
  const body = attr ? source.slice(0, attr.index) : source;
  const plain = html ? decodeEntities(stripTags(body)) : markdownToPlain(body);
  return { id: attr ? attr[1] : slugify(plain, seen), body, text: plain.trim() };
}

function uniqueId(base, taken) {
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  taken.add(id);
  return id;
}

function editDistance(a, b) {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

/** Closest known ID to `target`, or "" when nothing is near enough to be a typo. */
export function suggestId(target, candidates) {
  let best = "";
  let bestDist = Number.POSITIVE_INFINITY;
  for (const cand of candidates) {
    const dist = editDistance(target.toLowerCase(), cand.toLowerCase());
    if (dist < bestDist) {
      best = cand;
      bestDist = dist;
    }
  }
  return bestDist <= Math.max(2, Math.floor(target.length / 3)) ? best : "";
}

function didYouMean(target, candidates) {
  const hint = suggestId(target, candidates);
  return hint ? `; did you mean "${hint}"?` : "";
}

function scanMarkdownRefs(line, lineNo, state, block = null) {
  for (const match of line.matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g)) {
    state.assets.push({ kind: "image", path: match[1], line: lineNo });
  }
  for (const match of line.matchAll(/(?<!!)\[[^\]]*\]\(#([^)\s]+)\)/g)) {
    state.links.push({ kind: "anchor", target: match[1], line: lineNo, block });
  }
}

function parseParent(raw) {
  const s = String(raw || "").trim();
  if (!s) return null;
  const pipe = s.indexOf("|");
  const href = (pipe === -1 ? s : s.slice(0, pipe)).trim();
  const label = (pipe === -1 ? "" : s.slice(pipe + 1)).trim();
  if (!href) return null;
  return { href, label: label || "Back" };
}

function parseFrontmatter(lines, baseLine, errors) {
  let start = 0;
  while (start < lines.length && lines[start].trim() === "") start++;
  if (start >= lines.length || lines[start].trim() !== "---") {
    return { meta: {}, metaLines: {}, nextIndex: 0 };
  }
  let end = -1;
  for (let i = start + 1; i < lines.length; i++) {
    if (lines[i].trim() === "---") {
      end = i;
      break;
    }
  }
  if (end === -1) {
    errors.push({ line: baseLine + start, message: "Unclosed frontmatter block (missing ---)" });
    return { meta: {}, metaLines: {}, nextIndex: start + 1 };
  }
  const meta = {};
  const metaLines = {};
  for (let i = start + 1; i < end; i++) {
    const raw = lines[i].trim();
    if (!raw || raw.startsWith("#")) continue;
    const colon = raw.indexOf(":");
    if (colon < 1) {
      errors.push({ line: baseLine + i, message: `Invalid frontmatter line: ${raw}` });
      continue;
    }
    const key = raw.slice(0, colon).trim().toLowerCase();
    const val = unquote(raw.slice(colon + 1));
    if (key === "theme" && !VALID_THEMES.has(val)) {
      errors.push({
        line: baseLine + i,
        message: `Invalid theme "${val}" (expected "auto", "light", or "dark")`,
      });
    } else {
      meta[key] = val;
      metaLines[key] = baseLine + i;
    }
  }
  return { meta, metaLines, nextIndex: end + 1 };
}

function tokenizeHeader(str) {
  const tokens = [];
  let i = 0;
  while (i < str.length) {
    while (i < str.length && /\s/.test(str[i])) i++;
    if (i >= str.length) break;
    if (str[i] === '"' || str[i] === "'") {
      const quote = str[i++];
      let buf = "";
      while (i < str.length && str[i] !== quote) {
        if (str[i] === "\\" && i + 1 < str.length) buf += str[++i];
        else buf += str[i];
        i++;
      }
      if (i < str.length) i++;
      tokens.push({ quoted: true, value: buf });
    } else {
      let buf = "";
      while (i < str.length && !/\s/.test(str[i])) {
        if (str[i] === '"' || str[i] === "'") {
          const quote = str[i];
          buf += str[i++];
          while (i < str.length && str[i] !== quote) {
            if (str[i] === "\\" && i + 1 < str.length) buf += str[i++] + str[i++];
            else buf += str[i++];
          }
          if (i < str.length) buf += str[i++];
        } else {
          buf += str[i++];
        }
      }
      tokens.push({ quoted: false, value: buf });
    }
  }
  return tokens;
}

/**
 * Pulls the first Pandoc-style `{#id .kind key="value"}` block out of `str`.
 * Returns the remaining text plus the parsed id, kind and attributes.
 */
function extractAttrs(str, lineNo, errors) {
  const m = /\s*\{\s*([#.][^{}]*)\}/.exec(str);
  if (!m) return { text: str.trim(), id: "", kind: "", attrs: {} };
  let id = "";
  let kind = "";
  const attrs = {};
  for (const tok of tokenizeHeader(m[1])) {
    const v = tok.value;
    if (!tok.quoted && v.startsWith("#") && ID_RE.test(v.slice(1))) id = v.slice(1);
    else if (!tok.quoted && v.startsWith(".") && ID_RE.test(v.slice(1)))
      kind ||= v.slice(1).toLowerCase();
    else if (!tok.quoted && v.indexOf("=") > 0) {
      const key = v.slice(0, v.indexOf("=")).toLowerCase();
      if (ITEM_ATTR_KEYS.has(key))
        attrs[key === "href" ? "link" : key] = unwrapValue(v.slice(v.indexOf("=") + 1));
      else errors.push({ line: lineNo, message: `Unknown attribute "${key}" in {${m[1].trim()}}` });
    } else {
      errors.push({ line: lineNo, message: `Invalid token "${v}" in {${m[1].trim()}}` });
    }
  }
  const text = (str.slice(0, m.index) + str.slice(m.index + m[0].length)).trim();
  return { text, id, kind, attrs };
}

/**
 * Shared `::: <type> [id] ["Title"] [key=value ...] [{#id}]` header parser.
 * A leading bare token is the view ID when it is a valid ID followed by a quoted title,
 * an option or an attribute block (always, for graphs); leftover bare words form the title.
 */
function parseDirectiveHeader(type, rest, allowedOpts, lineNo, errors, { requireId = false } = {}) {
  const { text, id: attrId } = extractAttrs(rest, lineNo, errors);
  const hadAttrs = text !== rest.trim();
  const tokens = tokenizeHeader(text);
  let id = attrId;
  const first = tokens[0];
  if (first && !first.quoted && ID_RE.test(first.value)) {
    const next = tokens[1];
    if (requireId || hadAttrs || next?.quoted || next?.value.includes("=")) {
      id ||= first.value;
      tokens.shift();
    }
  }
  if (requireId && !id) {
    errors.push({
      line: lineNo,
      message: `::: ${type} requires a valid ID (e.g. ::: ${type} overview "System Overview")`,
    });
    return null;
  }
  let title = "";
  const bare = [];
  const opts = {};
  for (const tok of tokens) {
    if (tok.quoted) {
      if (!title) title = tok.value;
      else
        errors.push({
          line: lineNo,
          message: `Unexpected token "${tok.value}" in ::: ${type} header`,
        });
    } else if (tok.value.indexOf("=") > 0) {
      const eq = tok.value.indexOf("=");
      const key = tok.value.slice(0, eq).toLowerCase();
      if (allowedOpts.includes(key)) opts[key] = unquote(tok.value.slice(eq + 1));
      else errors.push({ line: lineNo, message: `Unknown ${type} option "${key}"` });
    } else {
      bare.push(tok.value);
    }
  }
  if (bare.length > 0) {
    if (title) {
      errors.push({
        line: lineNo,
        message: `Unexpected token "${bare[0]}" in ::: ${type} header`,
      });
    } else {
      title = bare.join(" ");
    }
  }
  return { id, title, opts };
}

/** Calls `visit(i)` at each index outside quoted strings and `[...]` brackets until it returns a value. */
function scanUnquoted(str, visit) {
  let quote = null;
  let bracketDepth = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (quote) {
      if (ch === "\\" && i + 1 < str.length) i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "[") {
      bracketDepth++;
      continue;
    }
    if (ch === "]" && bracketDepth > 0) {
      bracketDepth--;
      continue;
    }
    if (bracketDepth > 0) continue;
    const hit = visit(i);
    if (hit !== undefined) return hit;
  }
  return null;
}

function findEdgeOperator(line) {
  return scanUnquoted(line, (i) => {
    if (line.startsWith("-.->", i)) return { index: i, op: "-.->", style: "dashed" };
    if (line.startsWith("==>", i)) return { index: i, op: "==>", style: "thick" };
    if (line.startsWith("->", i)) return { index: i, op: "->", style: "solid" };
    return undefined;
  });
}

// Splits "<left> : <right>" at the first colon outside quotes and brackets that has
// whitespace on one side, so URLs and `:::kind` stay intact.
function splitAtColon(str) {
  const hit = scanUnquoted(str, (i) => {
    if (str[i] !== ":") return undefined;
    if (str.startsWith(":::", i) || (i >= 2 && str.startsWith(":::", i - 2))) return undefined;
    const prev = i > 0 ? str[i - 1] : " ";
    const next = i + 1 < str.length ? str[i + 1] : " ";
    if (/\s/.test(prev) || /\s/.test(next)) {
      return { head: str.slice(0, i).trim(), tail: str.slice(i + 1).trim() };
    }
    return undefined;
  });
  return hit ?? { head: str.trim(), tail: null };
}

function parseNodeSpec(raw, lineNo, errors) {
  let i = 0;
  const s = raw.trim();
  const idMatch = /^[a-zA-Z0-9_-]+/.exec(s);
  if (!idMatch) {
    errors.push({ line: lineNo, message: `Expected node ID at "${s.slice(0, 32)}"` });
    return null;
  }
  const id = idMatch[0];
  i = id.length;

  let isDeclaration = false;
  let label = null;
  let kind = null;
  const attrs = {};

  if (s[i] === "[") {
    isDeclaration = true;
    i++;
    let quote = null;
    let buf = "";
    let closed = false;
    while (i < s.length) {
      const ch = s[i];
      if (quote) {
        if (ch === "\\" && i + 1 < s.length) {
          buf += ch + s[++i];
        } else {
          if (ch === quote) quote = null;
          buf += ch;
        }
      } else if (ch === '"' || ch === "'") {
        quote = ch;
        buf += ch;
      } else if (ch === "]") {
        closed = true;
        i++;
        break;
      } else {
        buf += ch;
      }
      i++;
    }
    if (!closed) {
      errors.push({ line: lineNo, message: `Unclosed "[" in node "${id}"` });
      return null;
    }
    label = unquote(buf);
  }

  if (s.startsWith(":::", i)) {
    isDeclaration = true;
    i += 3;
    const kindMatch = /^[a-zA-Z0-9_-]+/.exec(s.slice(i));
    if (!kindMatch) {
      errors.push({ line: lineNo, message: `Missing semantic kind after ":::" on node "${id}"` });
      return null;
    }
    kind = kindMatch[0].toLowerCase();
    i += kind.length;
  }

  const rest = s.slice(i).trim();
  if (rest) {
    isDeclaration = true;
    const tokens = tokenizeHeader(rest);
    for (const tok of tokens) {
      if (tok.quoted) {
        if (label === null) {
          label = tok.value.replace(/\\n/g, "\n");
        } else {
          errors.push({
            line: lineNo,
            message: `Unexpected token "${tok.value}" on node "${id}"`,
          });
        }
        continue;
      }
      const eq = tok.value.indexOf("=");
      if (eq < 1) {
        errors.push({
          line: lineNo,
          message: `Invalid attribute "${tok.value}" on node "${id}" (expected key="value")`,
        });
        continue;
      }
      const key = tok.value.slice(0, eq).toLowerCase();
      const val = unquote(tok.value.slice(eq + 1));
      if (!NODE_ATTR_KEYS.has(key)) {
        errors.push({
          line: lineNo,
          message: `Unknown node attribute "${key}" on node "${id}"`,
        });
        continue;
      }
      attrs[key] = val;
    }
  }

  return { id, isDeclaration, label, kind, attrs, line: lineNo };
}

function splitLabelLines(label) {
  const parts = String(label).split("\n");
  return {
    title: parts[0]?.trim() || "",
    subtitle: parts.slice(1).join("\n").trim(),
  };
}

/** `- Key: Value` → `{ key, value, reserved }` where reserved is "opens" | "file" | "link" | "". */
function parseFieldLine(trimmed) {
  const m = FIELD_RE.exec(trimmed);
  if (!m || /^https?$/i.test(m[1])) return null;
  const key = m[1].trim();
  const lower = key.toLowerCase();
  if (RESERVED_FIELDS.has(lower)) return { key, value: unwrapValue(m[2]), reserved: lower };
  return { key, value: m[2].trim(), reserved: "" };
}

/**
 * Parses an item's Markdown body (graph `## id` detail, card body). Reserved
 * `- Opens/File/Link:` lines become fields, other `- Key: Value` lines become `meta`,
 * and the first fenced block is the code snippet.
 */
function parseItemBody(rawLines, startLine, state, block) {
  const fields = { opens: "", opensLine: 0, file: "", link: "" };
  const meta = [];
  const mdLines = [];
  let codeSnippet = "";
  let codeLang = "";
  let codeLines = null;

  for (const { raw, trimmed, lineNo, fence } of scanLines(rawLines, startLine)) {
    if (fence) {
      if (fence === "open" && !codeSnippet && !codeLines) {
        codeLang = trimmed.replace(/^(`{3,}|~{3,})/, "").trim();
        codeLines = [];
      } else if (fence === "inside" && codeLines) {
        codeLines.push(raw);
      } else if (fence === "close" && codeLines) {
        codeSnippet = codeLines.join("\n");
        codeLines = null;
      }
      mdLines.push(raw);
      continue;
    }

    scanMarkdownRefs(raw, lineNo, state, block);
    const field = parseFieldLine(trimmed);
    if (field?.reserved) {
      fields[field.reserved] = field.value;
      if (field.reserved === "opens") fields.opensLine = lineNo;
      continue;
    }
    if (field) {
      meta.push({ key: field.key, value: field.value });
      continue;
    }
    mdLines.push(raw);
  }

  return {
    md: mdLines.join("\n").trim(),
    meta,
    codeSnippet,
    codeLang,
    ...fields,
  };
}

function pushOpens(state, target, line, block, from) {
  if (target) state.links.push({ kind: "opens", target, line, block, from });
}

function recordItemAttrs(state, attrs, line, block, from) {
  if (attrs.img) state.assets.push({ kind: "image", path: attrs.img, line });
  if (attrs.video) state.assets.push({ kind: "video", path: attrs.video, line });
  pushOpens(state, attrs.opens, line, block, from);
}

function parseGraphBlock(headerArgs, bodyLines, headerLine, bodyStartLine, state) {
  const { errors } = state;
  const header = parseDirectiveHeader("graph", headerArgs, ["layout"], headerLine, errors, {
    requireId: true,
  });
  if (!header) return null;
  const id = header.id;
  let layout = "TB";
  if (header.opts.layout) {
    const dir = header.opts.layout.toUpperCase();
    if (dir === "TB" || dir === "LR") layout = dir;
    else
      errors.push({
        line: headerLine,
        message: `Invalid layout "${header.opts.layout}" on graph "${id}" (expected TB or LR)`,
      });
  }

  const graph = {
    type: "graph",
    id,
    title: header.title || id,
    layout,
    groups: [],
    nodes: [],
    edges: [],
    line: headerLine,
  };
  const nodesById = new Map();
  const groupsById = new Map();
  const groupStack = [];
  const details = new Map();
  const refs = [];
  const members = [];
  const declared = [];

  let activeDetail = null;

  const registerNode = (spec) => {
    if (!spec.isDeclaration) {
      refs.push({ id: spec.id, line: spec.line });
      return;
    }
    if (nodesById.has(spec.id)) {
      errors.push({
        line: spec.line,
        message: `Duplicate node ID "${spec.id}" in graph "${id}"`,
      });
      return;
    }
    const { title: nodeTitle, subtitle } = splitLabelLines(spec.label ?? spec.id);
    const node = {
      id: spec.id,
      title: nodeTitle || spec.id,
      subtitle,
      kind: spec.kind || "neutral",
      group: spec.attrs.in ?? (groupStack.length > 0 ? groupStack.at(-1).id : null),
      img: spec.attrs.img || "",
      video: spec.attrs.video || "",
      code: spec.attrs.code || "",
      codeSnippet: "",
      href: spec.attrs.href || "",
      file: spec.attrs.file || "",
      card: spec.attrs.card || "",
      opens: spec.attrs.opens || "",
      detailMd: "",
      line: spec.line,
    };
    graph.nodes.push(node);
    nodesById.set(node.id, node);
    declared.push({ node, hasLabel: spec.label !== null, hasKind: Boolean(spec.kind) });
    recordItemAttrs(state, node, node.line, graph, node.id);
  };

  for (const { raw, trimmed, lineNo, fence } of scanLines(bodyLines, bodyStartLine)) {
    if (fence && activeDetail) {
      activeDetail.lines.push(raw);
      continue;
    }
    if (fence) {
      if (fence === "open") {
        errors.push({
          line: lineNo,
          message: `Code fence outside a "## <node-id>" detail section in graph "${id}"`,
        });
      }
      continue;
    }

    const detailMatch = /^(?:##|###)\s+([a-zA-Z0-9_-]+)\s*$/.exec(trimmed);
    if (detailMatch) {
      if (details.has(detailMatch[1])) {
        errors.push({
          line: lineNo,
          message: `Duplicate detail section "## ${detailMatch[1]}" in graph "${id}"`,
        });
      }
      activeDetail = { line: lineNo + 1, lines: [] };
      details.set(detailMatch[1], activeDetail);
      continue;
    }

    if (activeDetail) {
      activeDetail.lines.push(raw);
      continue;
    }

    if (
      !trimmed ||
      trimmed.startsWith("//") ||
      (trimmed.startsWith("#") && !trimmed.startsWith("##"))
    ) {
      continue;
    }

    if (trimmed === "end") {
      if (groupStack.length === 0) {
        errors.push({
          line: lineNo,
          message: `Unexpected "end" with no open group in graph "${id}"`,
        });
      } else {
        groupStack.pop();
      }
      continue;
    }

    if (/^group\s+/i.test(trimmed)) {
      const { head, tail } = splitAtColon(trimmed.slice(5).trim());
      const gTokens = tokenizeHeader(head);
      if (gTokens.length === 0 || gTokens[0].quoted || !ID_RE.test(gTokens[0].value)) {
        errors.push({
          line: lineNo,
          message: `Invalid group declaration "${trimmed}" (expected: group <id> "Label")`,
        });
        continue;
      }
      const gid = gTokens[0].value;
      if (groupStack.length > 0) {
        errors.push({
          line: lineNo,
          message: `Group "${gid}" is nested inside "${groupStack.at(-1).id}"; groups don't nest (close it with "end" first)`,
        });
      }
      if (groupsById.has(gid)) {
        errors.push({ line: lineNo, message: `Duplicate group ID "${gid}" in graph "${id}"` });
        continue;
      }
      let gLabel = gid;
      let collapsed = false;
      for (let i = 1; i < gTokens.length; i++) {
        const gt = gTokens[i];
        if (gt.quoted) gLabel = gt.value;
        else if (gt.value.toLowerCase() === "collapsed=true") collapsed = true;
        else if (gt.value.toLowerCase() === "collapsed=false") collapsed = false;
        else errors.push({ line: lineNo, message: `Unknown group option "${gt.value}"` });
      }
      const groupObj = { id: gid, label: gLabel, collapsed, line: lineNo };
      graph.groups.push(groupObj);
      groupsById.set(gid, groupObj);
      if (tail === null) {
        groupStack.push(groupObj);
        continue;
      }
      // `group <id> "Label" : a b c` places existing nodes or page items in one line.
      for (const tok of tokenizeHeader(tail)) {
        if (tok.quoted || !ID_RE.test(tok.value)) {
          errors.push({ line: lineNo, message: `Invalid group member "${tok.value}" in "${gid}"` });
          continue;
        }
        members.push({ group: gid, id: tok.value, line: lineNo });
      }
      continue;
    }

    const edgeOp = findEdgeOperator(trimmed);
    if (edgeOp) {
      const leftPart = trimmed.slice(0, edgeOp.index).trim();
      const rightRaw = trimmed.slice(edgeOp.index + edgeOp.op.length).trim();
      if (!leftPart || !rightRaw) {
        errors.push({ line: lineNo, message: `Malformed edge "${trimmed}" in graph "${id}"` });
        continue;
      }
      const { head: targetPart, tail } = splitAtColon(rightRaw);
      const leftSpec = parseNodeSpec(leftPart, lineNo, errors);
      const rightSpec = parseNodeSpec(targetPart, lineNo, errors);
      if (!leftSpec || !rightSpec) continue;
      registerNode(leftSpec);
      registerNode(rightSpec);
      graph.edges.push({
        id: `${id}-e${graph.edges.length + 1}`,
        source: leftSpec.id,
        target: rightSpec.id,
        style: edgeOp.style,
        label: tail === null ? "" : unquote(tail),
        view: id,
        line: lineNo,
      });
      continue;
    }

    const nodeSpec = parseNodeSpec(trimmed, lineNo, errors);
    if (nodeSpec) {
      // A bare ID on its own line declares a node (hydrated from the page item if one exists).
      nodeSpec.isDeclaration = true;
      registerNode(nodeSpec);
    }
  }

  for (const unclosed of groupStack) {
    errors.push({
      line: unclosed.line,
      message: `Unclosed group "${unclosed.id}" in graph "${id}" (missing "end")`,
    });
  }

  const parsedDetails = new Map();
  for (const [nodeId, section] of details) {
    const parsed = parseItemBody(section.lines, section.line, state, graph);
    parsedDetails.set(nodeId, { ...parsed, line: section.line });
    pushOpens(state, parsed.opens, parsed.opensLine, graph, nodeId);
  }

  for (const { node, hasLabel, hasKind } of declared) {
    const detail = parsedDetails.get(node.id);
    if (detail) applyDetail(node, detail);
    state.decls.push({
      id: node.id,
      explicit: false,
      // A labeled node defines an item; a bare `id` line or `id:::kind` only points at one,
      // so it doesn't keep a card or milestone from deriving the same ID.
      reserve: hasLabel,
      line: node.line,
      block: graph,
      fields: {
        title: hasLabel ? node.title : "",
        subtitle: node.subtitle,
        kind: hasKind ? node.kind : "",
        md: detail?.md ?? "",
        meta: detail?.meta ?? [],
        file: node.file,
        link: node.href,
        opens: node.opens,
        img: node.img,
        video: node.video,
        code: node.code,
        codeSnippet: node.codeSnippet,
      },
    });
  }

  state.graphParts.set(graph, { nodesById, groupsById, refs, members, declared, parsedDetails });
  return graph;
}

function applyDetail(node, detail) {
  node.detailMd = detail.md;
  if (detail.codeSnippet) {
    node.codeSnippet = detail.codeSnippet;
    if (!node.code && detail.codeLang) node.code = detail.codeLang;
  }
  if (detail.opens && !node.opens) node.opens = detail.opens;
  if (detail.link && !node.href) node.href = detail.link;
  if (detail.file && !node.file) node.file = detail.file;
}

function parseHeightOpt(type, header, fallback, min, headerLine, errors) {
  if (header.opts.height === undefined) return fallback;
  const n = Number(header.opts.height);
  if (Number.isFinite(n) && n >= min) return n;
  errors.push({
    line: headerLine,
    message: `Invalid ${type} height "height=${header.opts.height}"`,
  });
  return fallback;
}

function parseChartBlock(headerArgs, bodyLines, headerLine, bodyStartLine, state) {
  const header = parseDirectiveHeader("chart", headerArgs, ["height"], headerLine, state.errors);
  const height = parseHeightOpt("chart", header, 340, 120, headerLine, state.errors);
  const rawJson = bodyLines.join("\n").trim();
  let spec = null;
  if (!rawJson) {
    state.errors.push({ line: bodyStartLine, message: "Empty ::: chart JSON spec" });
  } else {
    try {
      spec = JSON.parse(rawJson);
      if (!spec || typeof spec !== "object" || Array.isArray(spec)) {
        state.errors.push({ line: bodyStartLine, message: "::: chart spec must be a JSON object" });
        spec = null;
      }
    } catch (err) {
      state.errors.push({
        line: bodyStartLine,
        message: `Invalid JSON in ::: chart: ${err.message}`,
      });
    }
  }
  return { type: "chart", id: header.id, title: header.title, height, spec, line: headerLine };
}

function parseMindmapBlock(headerArgs, bodyLines, headerLine, bodyStartLine, state) {
  const header = parseDirectiveHeader("mindmap", headerArgs, ["height"], headerLine, state.errors);
  const height = parseHeightOpt("mindmap", header, 380, 160, headerLine, state.errors);
  const markdown = bodyLines.join("\n").trim();
  if (!markdown) {
    state.errors.push({ line: bodyStartLine, message: "Empty ::: mindmap block" });
  }
  return {
    type: "mindmap",
    id: header.id,
    title: header.title,
    height,
    markdown,
    line: headerLine,
  };
}

function extractMermaidFrontmatterTitle(code) {
  const lines = code.split("\n");
  if (lines[0]?.trim() !== "---") return "";
  let title = "";
  for (let i = 1; i < lines.length; i++) {
    const raw = lines[i];
    if (raw.trim() === "---") return title;
    if (!title && /^title\s*:/i.test(raw)) {
      let val = raw.slice(raw.indexOf(":") + 1).trim();
      if (!val.startsWith('"') && !val.startsWith("'")) {
        const hash = val.search(/\s+#/);
        if (hash !== -1) val = val.slice(0, hash).trim();
      }
      const singleQuoted = val.length >= 2 && val[0] === "'" && val.at(-1) === "'";
      title = singleQuoted ? val.slice(1, -1).replace(/''/g, "'") : unquote(val);
    }
  }
  return "";
}

function parseMermaidBlock(headerArgs, bodyLines, headerLine, bodyStartLine, state) {
  const header = parseDirectiveHeader("mermaid", headerArgs, ["height"], headerLine, state.errors);
  const height = parseHeightOpt("mermaid", header, null, 160, headerLine, state.errors);
  const code = bodyLines.join("\n").trim();
  if (!code) {
    state.errors.push({ line: bodyStartLine, message: "Empty mermaid block" });
  }
  const title = header.title || extractMermaidFrontmatterTitle(code);
  return {
    type: "mermaid",
    id: header.id,
    title,
    height,
    code,
    line: headerLine,
  };
}

function parseCompareBlock(headerArgs, bodyLines, headerLine, bodyStartLine, state) {
  const header = parseDirectiveHeader("compare", headerArgs, [], headerLine, state.errors);
  const cfg = { before: "", after: "", beforeLabel: "Before", afterLabel: "After" };
  for (let idx = 0; idx < bodyLines.length; idx++) {
    const trimmed = bodyLines[idx].trim();
    const lineNo = bodyStartLine + idx;
    if (!trimmed || trimmed.startsWith("#")) continue;
    const colon = trimmed.indexOf(":");
    if (colon < 1) {
      state.errors.push({ line: lineNo, message: `Invalid ::: compare line: ${trimmed}` });
      continue;
    }
    const key = trimmed.slice(0, colon).trim().toLowerCase();
    const val = unquote(trimmed.slice(colon + 1));
    if (key === "before") {
      cfg.before = val;
      state.assets.push({ kind: "image", path: val, line: lineNo });
    } else if (key === "after") {
      cfg.after = val;
      state.assets.push({ kind: "image", path: val, line: lineNo });
    } else if (key === "beforelabel") {
      cfg.beforeLabel = val;
    } else if (key === "afterlabel") {
      cfg.afterLabel = val;
    } else {
      state.errors.push({ line: lineNo, message: `Unknown ::: compare key "${key}"` });
    }
  }
  if (!cfg.before) {
    state.errors.push({ line: headerLine, message: '::: compare is missing "before:" image path' });
  }
  if (!cfg.after) {
    state.errors.push({ line: headerLine, message: '::: compare is missing "after:" image path' });
  }
  return { type: "compare", id: header.id, title: header.title, ...cfg, line: headerLine };
}

function parseShotBlock(headerArgs, bodyLines, headerLine, bodyStartLine, state) {
  const header = parseDirectiveHeader("shot", headerArgs, [], headerLine, state.errors);
  const block = {
    type: "shot",
    id: header.id,
    title: header.title,
    src: "",
    manifest: "",
    shotId: "",
    regions: [],
    line: headerLine,
  };
  let manifestLine = headerLine;

  for (let idx = 0; idx < bodyLines.length; idx++) {
    const trimmed = bodyLines[idx].trim();
    const lineNo = bodyStartLine + idx;
    if (!trimmed || trimmed.startsWith("#")) continue;
    const colon = trimmed.indexOf(":");
    if (colon < 1) {
      state.errors.push({ line: lineNo, message: `Invalid ::: shot line: ${trimmed}` });
      continue;
    }
    const key = trimmed.slice(0, colon).trim().toLowerCase();
    const val = trimmed.slice(colon + 1).trim();
    if (key === "src") {
      block.src = unquote(val);
      state.assets.push({ kind: "image", path: block.src, line: lineNo });
    } else if (key === "manifest") {
      block.manifest = unquote(val);
      manifestLine = lineNo;
    } else if (key === "shot") {
      block.shotId = unquote(val);
    } else if (key === "region") {
      const parts = val.split("|").map((p) => p.trim());
      const coords = parts[0]?.split(",").map((n) => Number(n.trim()));
      const label = parts[1] ? extractAttrs(parts[1], lineNo, state.errors) : null;
      if (
        coords?.length !== 4 ||
        coords.some((n) => !Number.isFinite(n)) ||
        coords[2] <= 0 ||
        coords[3] <= 0 ||
        !label?.text
      ) {
        state.errors.push({
          line: lineNo,
          message: `Invalid region "${val}" (expected: x,y,w,h | Label | Optional note)`,
        });
        continue;
      }
      const region = {
        id: label.id,
        x: coords[0],
        y: coords[1],
        w: coords[2],
        h: coords[3],
        label: label.text,
        note: parts[2] || "",
      };
      block.regions.push(region);
      recordItemAttrs(state, label.attrs, lineNo, block, region);
      state.decls.push({
        id: label.id,
        explicit: Boolean(label.id),
        line: lineNo,
        block,
        target: region,
        fields: { title: label.text, kind: label.kind, md: region.note, ...label.attrs },
      });
    } else {
      state.errors.push({ line: lineNo, message: `Unknown ::: shot key "${key}"` });
    }
  }

  if (block.manifest) {
    state.assets.push({
      kind: "manifest",
      path: block.manifest,
      shotId: block.shotId,
      line: manifestLine,
    });
  }
  if (!block.src && !block.manifest) {
    state.errors.push({
      line: headerLine,
      message: '::: shot requires "src:" and/or "manifest:"',
    });
  }
  return block;
}

function parseTabsBlock(bodyLines, headerLine, bodyStartLine, state) {
  const tabs = [];
  let current = null;

  for (const { raw, trimmed, lineNo, fence } of scanLines(bodyLines, bodyStartLine)) {
    if (!fence && /^###\s+(.+)$/.test(trimmed)) {
      if (current) tabs.push({ title: current.title, markdown: current.lines.join("\n").trim() });
      current = { title: trimmed.slice(4).trim(), lines: [] };
      continue;
    }
    if (!fence) scanMarkdownRefs(raw, lineNo, state);
    if (current) current.lines.push(raw);
  }
  if (current) tabs.push({ title: current.title, markdown: current.lines.join("\n").trim() });
  if (tabs.length === 0) {
    state.errors.push({
      line: headerLine,
      message: "::: tabs requires at least one ### Tab heading",
    });
  }
  return { type: "tabs", tabs, line: headerLine };
}

function parseCalloutBlock(headerArgs, bodyLines, headerLine, bodyStartLine, state) {
  const header = parseDirectiveHeader("callout", headerArgs, [], headerLine, state.errors);
  for (const { raw, lineNo, fence } of scanLines(bodyLines, bodyStartLine)) {
    if (!fence) scanMarkdownRefs(raw, lineNo, state);
  }
  return {
    type: "callout",
    title: header.title,
    markdown: bodyLines.join("\n").trim(),
    line: headerLine,
  };
}

function parseTimelineMilestone(content) {
  let rest = content.trim();
  let status = "";
  const statusMatch = /^\[([^\]]+)\]\s*(.*)$/.exec(rest);
  if (statusMatch) {
    status = statusMatch[1].trim();
    rest = statusMatch[2].trim();
  }

  const refMatch = /^@([a-zA-Z0-9_-]+)$/.exec(rest);
  if (refMatch) return { status, title: "", body: "", ref: refMatch[1] };

  let title = rest;
  let body = "";
  const boldSplit = /^\*\*([^*]+)\*\*\s*(?:[—–:]|-\s)\s*(.*)$/.exec(rest);
  if (boldSplit) {
    title = boldSplit[1].trim();
    body = boldSplit[2].trim();
  } else {
    const boldOnly = /^\*\*([^*]+)\*\*\s*$/.exec(rest);
    if (boldOnly) {
      title = boldOnly[1].trim();
    }
  }

  return { status, title, body, ref: "" };
}

function parseTimelineBlock(headerArgs, bodyLines, headerLine, bodyStartLine, state) {
  const header = parseDirectiveHeader("timeline", headerArgs, [], headerLine, state.errors);
  const block = {
    type: "timeline",
    id: header.id,
    title: header.title,
    groups: [],
    line: headerLine,
  };
  let currentGroup = null;
  let last = null;
  let totalItems = 0;

  const flush = () => {
    if (!last) return;
    if (last.decl) last.decl.fields.md = last.mdLines.join("\n");
    last = null;
  };

  for (let idx = 0; idx < bodyLines.length; idx++) {
    const raw = bodyLines[idx];
    const trimmed = raw.trim();
    const lineNo = bodyStartLine + idx;
    if (!trimmed) continue;

    scanMarkdownRefs(raw, lineNo, state, block);

    const eraMatch = /^#{2,3}\s+(.+?)\s*#*$/.exec(trimmed);
    if (eraMatch) {
      flush();
      currentGroup = { heading: eraMatch[1].trim(), items: [] };
      block.groups.push(currentGroup);
      continue;
    }

    if (/^\s+[-*]\s+/.test(raw) && last) {
      const field = parseFieldLine(trimmed);
      if (field?.reserved) {
        const fields = last.decl?.fields ?? last.refFields;
        fields[field.reserved] = field.value;
        last.item[field.reserved] = field.value;
        if (field.reserved === "opens") pushOpens(state, field.value, lineNo, block, last.item);
        continue;
      }
      const detail = trimmed.replace(/^[-*]\s+/, "");
      if (field) {
        (last.decl?.fields ?? last.refFields).meta.push({ key: field.key, value: field.value });
      } else {
        last.mdLines.push(`- ${detail}`);
      }
      // Meta rows stay in `details` too, so the current timeline UI keeps showing them.
      last.item.details.push(detail);
      continue;
    }

    const itemMatch = /^[-*]\s+(.+)$/.exec(trimmed);
    if (!itemMatch) continue;
    flush();
    const attrs = extractAttrs(itemMatch[1], lineNo, state.errors);
    const parsed = parseTimelineMilestone(attrs.text);
    const item = {
      id: attrs.id || parsed.ref,
      status: parsed.status,
      title: parsed.title,
      body: parsed.body,
      details: [],
      line: lineNo,
    };
    if (!currentGroup) {
      currentGroup = { heading: "", items: [] };
      block.groups.push(currentGroup);
    }
    currentGroup.items.push(item);
    totalItems++;
    if (parsed.ref) {
      const refFields = { meta: [] };
      state.timelineRefs.push({ item, ref: parsed.ref, line: lineNo, block, refFields });
      state.links.push({ kind: "ref", target: parsed.ref, line: lineNo, block });
      last = { item, decl: null, refFields, mdLines: [] };
      continue;
    }
    const decl = {
      id: attrs.id,
      explicit: Boolean(attrs.id),
      line: lineNo,
      block,
      target: item,
      fields: {
        title: parsed.title,
        subtitle: parsed.body,
        kind: attrs.kind,
        tags: parsed.status ? [parsed.status] : [],
        meta: [],
        ...attrs.attrs,
      },
    };
    state.decls.push(decl);
    recordItemAttrs(state, attrs.attrs, lineNo, block, item);
    last = { item, decl, mdLines: [] };
  }
  flush();

  if (totalItems === 0) {
    state.errors.push({
      line: headerLine,
      message: "::: timeline requires at least one milestone (- ...)",
    });
  }

  return block;
}

function parseCardsBlock(headerArgs, bodyLines, headerLine, bodyStartLine, state) {
  const header = parseDirectiveHeader("cards", headerArgs, ["cols"], headerLine, state.errors);
  let cols = null;
  if (header.opts.cols !== undefined) {
    const n = Number(header.opts.cols);
    if (Number.isInteger(n) && n >= 2 && n <= 4) {
      cols = n;
    } else {
      state.errors.push({
        line: headerLine,
        message: `Invalid cards cols "cols=${header.opts.cols}" (expected cols=2, 3, or 4)`,
      });
    }
  }
  const block = {
    type: "cards",
    id: header.id,
    title: header.title,
    cols,
    cards: [],
    line: headerLine,
  };

  let current = null;
  const flushCard = () => {
    if (!current) return;
    const body = parseItemBody(current.lines, current.line + 1, state, block);
    const { attrs } = current;
    const card = {
      id: attrs.id,
      title: current.title,
      kind: attrs.kind,
      tags: current.tags,
      markdown: body.md,
      meta: body.meta,
      file: body.file || attrs.attrs.file || "",
      link: body.link || attrs.attrs.link || "",
      opens: body.opens || attrs.attrs.opens || "",
      line: current.line,
    };
    block.cards.push(card);
    recordItemAttrs(state, attrs.attrs, current.line, block, card);
    pushOpens(state, body.opens, body.opensLine, block, card);
    state.decls.push({
      id: attrs.id,
      explicit: Boolean(attrs.id),
      line: current.line,
      block,
      target: card,
      fields: {
        ...attrs.attrs,
        title: card.title,
        kind: card.kind,
        tags: card.tags,
        md: card.markdown,
        meta: card.meta,
        file: card.file,
        link: card.link,
        opens: card.opens,
        code: attrs.attrs.code || body.codeLang,
        codeSnippet: body.codeSnippet,
      },
    });
    current = null;
  };

  for (const { raw, trimmed, lineNo, fence } of scanLines(bodyLines, bodyStartLine)) {
    if (!fence && /^###\s+(.+)$/.test(trimmed)) {
      flushCard();
      const attrs = extractAttrs(trimmed.replace(/^###\s+/, ""), lineNo, state.errors);
      let heading = attrs.text;
      const tags = [];
      while (true) {
        const tagMatch = /\s*\[([^\]]+)\]\s*$/.exec(heading);
        if (!tagMatch) break;
        tags.unshift(tagMatch[1].trim());
        heading = heading.slice(0, tagMatch.index).trim();
      }
      current = { title: heading, tags, attrs, lines: [], line: lineNo };
      continue;
    }
    if (current) current.lines.push(raw);
    else if (!fence) scanMarkdownRefs(raw, lineNo, state, block);
  }
  flushCard();

  if (block.cards.length === 0) {
    state.errors.push({
      line: headerLine,
      message: "::: cards requires at least one ### Card heading",
    });
  }

  return block;
}

function splitStatsLabelDelta(rest) {
  const m = /^(.*?)\s*\(([^()]+)\)\s*$/.exec(rest);
  if (m?.[1].trim()) {
    return { label: m[1].trim(), delta: m[2].trim() };
  }
  return { label: rest.trim(), delta: "" };
}

function parseStatItem(content) {
  const trimmed = content.trim();
  // Pipe-separated: Value | Label | Delta
  if (trimmed.includes("|")) {
    const parts = trimmed.split("|").map((p) => p.trim());
    const value = parts[0].replace(/^\*\*(.+)\*\*$/, "$1").trim();
    const label = parts[1] || "";
    const delta = parts[2] || "";
    return { value, label, delta };
  }
  // Bold value: **Value** Label (delta)  or  **Value** — Label (delta)
  const boldMatch = /^\*\*([^*]+)\*\*\s*(?:[—–:]\s*|-\s+)?(.*)$/.exec(trimmed);
  if (boldMatch) {
    const value = boldMatch[1].trim();
    const { label, delta } = splitStatsLabelDelta(boldMatch[2]);
    return { value, label, delta };
  }
  // Fallback: first whitespace-delimited token as value, rest as label (optional delta)
  const plainMatch = /^(\S+)(?:\s+(?:[—–-]\s+)?(.*))?$/.exec(trimmed);
  if (plainMatch) {
    const value = plainMatch[1].trim();
    const { label, delta } = splitStatsLabelDelta(plainMatch[2] || "");
    return { value, label, delta };
  }
  return null;
}

function parseStatsBlock(headerArgs, bodyLines, headerLine, bodyStartLine, state) {
  const header = parseDirectiveHeader("stats", headerArgs, [], headerLine, state.errors);
  const items = [];

  for (let idx = 0; idx < bodyLines.length; idx++) {
    const trimmed = bodyLines[idx].trim();
    const lineNo = bodyStartLine + idx;
    if (!trimmed) continue;

    const bulletMatch = /^[-*]\s+(.+)$/.exec(trimmed);
    if (!bulletMatch) continue;

    const parsed = parseStatItem(bulletMatch[1]);
    if (parsed?.value) {
      items.push({ ...parsed, line: lineNo });
    }
  }

  if (items.length === 0) {
    state.errors.push({
      line: headerLine,
      message: "::: stats requires at least one metric item (- **Value** Label)",
    });
  }

  return { type: "stats", id: header.id, title: header.title, items, line: headerLine };
}

const DIRECTIVE_PARSERS = {
  graph: parseGraphBlock,
  chart: parseChartBlock,
  mindmap: parseMindmapBlock,
  compare: parseCompareBlock,
  shot: parseShotBlock,
  tabs: (_args, body, line, bodyLine, state) => parseTabsBlock(body, line, bodyLine, state),
  callout: parseCalloutBlock,
  timeline: parseTimelineBlock,
  cards: parseCardsBlock,
  stats: parseStatsBlock,
};

function newItem(id, line, definedIn) {
  return {
    id,
    title: "",
    subtitle: "",
    kind: "",
    tags: [],
    md: "",
    meta: [],
    file: "",
    link: "",
    opens: "",
    img: "",
    video: "",
    code: "",
    codeSnippet: "",
    line,
    definedIn,
    appearsIn: [],
  };
}

// First non-empty value wins, so the earliest definition on the page owns each field.
function mergeItem(item, fields) {
  for (const [key, value] of Object.entries(fields)) {
    if (!(key in item) || key === "id" || key === "line") continue;
    if (Array.isArray(value)) {
      if (item[key].length === 0 && value.length > 0) item[key] = value;
    } else if (value && !item[key]) {
      item[key] = value;
    }
  }
}

function nodeFromItem(item, group, line) {
  return {
    id: item.id,
    title: item.title || item.id,
    subtitle: item.subtitle,
    kind: item.kind || "neutral",
    group,
    img: item.img,
    video: item.video,
    code: item.code,
    codeSnippet: item.codeSnippet,
    href: item.link,
    file: item.file,
    card: "",
    opens: item.opens,
    detailMd: item.md,
    line,
  };
}

function fillNodeFromItem(node, item, { hasLabel, hasKind }) {
  if (!hasLabel && item.title) {
    node.title = item.title;
    node.subtitle = item.subtitle;
  }
  if (!hasKind && item.kind) node.kind = item.kind;
  for (const key of ["img", "video", "code", "codeSnippet", "file", "opens"]) {
    if (!node[key] && item[key]) node[key] = item[key];
  }
  if (!node.href && item.link) node.href = item.link;
  if (!node.detailMd) node.detailMd = item.md;
}

/**
 * Builds the page-wide registry once every block is parsed, so a reference may point at an
 * item defined earlier or later on the page: view IDs, item IDs (explicit first, then
 * derived), merged items, graph hydration, timeline `@id` refs, edges, outline and links.
 */
function buildRegistry(doc, state) {
  const { errors } = state;
  const taken = new Set(doc.headings.map((hd) => hd.id));
  const views = [];
  const viewsById = new Map();
  const typeCounts = {};

  const viewBlocks = doc.blocks.filter((b) => VIEW_TYPES.has(b.type));
  const explicitViewLines = new Map();
  for (const block of viewBlocks) {
    if (!block.id) continue;
    if (explicitViewLines.has(block.id)) {
      errors.push({
        line: block.line,
        message: `Duplicate view ID "${block.id}" (first used on line ${explicitViewLines.get(block.id)})`,
      });
      continue;
    }
    explicitViewLines.set(block.id, block.line);
    taken.add(block.id);
  }
  for (const block of viewBlocks) {
    typeCounts[block.type] = (typeCounts[block.type] ?? 0) + 1;
    if (!block.id) {
      const slug = block.title ? slugify(block.title, new Map()) : "";
      block.id = uniqueId(slug || `${block.type}-${typeCounts[block.type]}`, taken);
    }
    const view = {
      id: block.id,
      type: block.type,
      title: block.title || "",
      itemIds: [],
      block,
      line: block.line,
    };
    views.push(view);
    if (!viewsById.has(view.id)) viewsById.set(view.id, view);
  }
  doc.graphsById = new Map(
    views
      .filter((v) => v.type === "graph" && viewsById.get(v.id) === v)
      .map((v) => [v.id, v.block]),
  );

  // Item IDs: explicit `{#id}` and labeled graph node IDs are reserved before any is derived.
  const explicitLines = new Map();
  for (const decl of state.decls) {
    if (!decl.id) continue;
    if (decl.explicit) {
      if (explicitViewLines.has(decl.id)) {
        errors.push({
          line: decl.line,
          message: `Duplicate ID "${decl.id}" conflicts with view on line ${explicitViewLines.get(decl.id)}`,
        });
      } else if (explicitLines.has(decl.id)) {
        errors.push({
          line: decl.line,
          message: `Duplicate item ID "${decl.id}" (first defined on line ${explicitLines.get(decl.id)})`,
        });
      } else {
        explicitLines.set(decl.id, decl.line);
      }
    }
    if (decl.explicit || decl.reserve) taken.add(decl.id);
  }
  for (const decl of state.decls) {
    if (decl.id) continue;
    decl.id = uniqueId(slugify(decl.fields.title || "item", new Map()), taken);
    decl.target.id = decl.id;
  }

  const items = new Map();
  for (const decl of state.decls) {
    let item = items.get(decl.id);
    if (!item) {
      item = newItem(decl.id, decl.line, decl.block.id);
      items.set(decl.id, item);
    }
    mergeItem(item, decl.fields);
  }

  // Graph-local `## id` sections for nodes the graph only references enrich the page item.
  for (const parts of state.graphParts.values()) {
    for (const [nodeId, detail] of parts.parsedDetails) {
      if (parts.nodesById.has(nodeId)) continue;
      const item = items.get(nodeId);
      if (!item) continue;
      mergeItem(item, {
        md: detail.md,
        meta: detail.meta,
        file: detail.file,
        link: detail.link,
        opens: detail.opens,
        code: detail.codeLang,
        codeSnippet: detail.codeSnippet,
      });
    }
  }
  for (const item of items.values()) item.title ||= item.id;

  for (const [graph, parts] of state.graphParts) {
    hydrateGraph(graph, parts, items, errors);
  }

  for (const { item, ref, refFields } of state.timelineRefs) {
    const source = items.get(ref);
    if (!source) {
      item.title = `@${ref}`;
      continue;
    }
    item.title = source.title;
    item.body = source.subtitle || source.md.split(/\n\s*\n/)[0] || "";
    mergeItem(source, refFields);
  }

  const edges = [];
  for (const view of views) {
    const block = view.block;
    if (block.type === "graph") {
      view.itemIds = block.nodes.map((n) => n.id).filter((id) => items.has(id));
      view.groups = block.groups.map((g) => ({
        id: g.id,
        label: g.label,
        itemIds: block.nodes.filter((n) => n.group === g.id).map((n) => n.id),
      }));
      edges.push(...block.edges);
    } else if (block.type === "cards") {
      view.itemIds = block.cards.map((c) => c.id);
    } else if (block.type === "timeline") {
      view.groups = block.groups.map((g) => ({
        label: g.heading,
        itemIds: g.items.map((m) => m.id).filter((id) => items.has(id)),
      }));
      view.itemIds = view.groups.flatMap((g) => g.itemIds);
    } else if (block.type === "shot") {
      view.itemIds = block.regions.map((r) => r.id);
    }
    for (const itemId of new Set(view.itemIds)) {
      const item = items.get(itemId);
      if (item && !item.appearsIn.includes(view.id)) item.appearsIn.push(view.id);
    }
  }

  const links = state.links.map(({ block, from, ...link }) => {
    const out = { ...link };
    if (block) out.sourceView = block.id;
    if (from) out.from = typeof from === "string" ? from : from.id;
    return out;
  });
  if (doc.meta.focus) {
    links.push({ kind: "focus", target: doc.meta.focus, line: state.metaLines.focus ?? 1 });
  }
  if (doc.meta.parent) {
    links.push({
      kind: "parent",
      target: doc.meta.parent.href,
      line: state.metaLines.parent ?? 1,
    });
  }

  doc.items = items;
  doc.edges = edges;
  doc.views = views;
  doc.viewsById = viewsById;
  doc.links = links;
  doc.outline = buildOutline(doc.toc, views);
}

function hydrateGraph(graph, parts, items, errors) {
  const { nodesById, groupsById, refs, members, declared, parsedDetails } = parts;
  const ensureNode = (nodeId, line, group = null) => {
    let node = nodesById.get(nodeId);
    if (node) return node;
    const item = items.get(nodeId);
    if (!item) return null;
    node = nodeFromItem(item, group, line);
    const detail = parsedDetails.get(nodeId);
    if (detail) applyDetail(node, detail);
    graph.nodes.push(node);
    nodesById.set(nodeId, node);
    return node;
  };

  for (const { node, hasLabel, hasKind } of declared) {
    const item = items.get(node.id);
    if (item) fillNodeFromItem(node, item, { hasLabel, hasKind });
  }

  const known = () => [...new Set([...nodesById.keys(), ...items.keys()])];
  for (const m of members) {
    const node = ensureNode(m.id, m.line, m.group);
    if (!node) {
      errors.push({
        line: m.line,
        message: `Group "${m.group}" references undeclared node "${m.id}" in graph "${graph.id}"${didYouMean(m.id, known())}`,
      });
    } else if (node.group && node.group !== m.group) {
      errors.push({
        line: m.line,
        message: `Node "${m.id}" is already in group "${node.group}" in graph "${graph.id}"`,
      });
    } else {
      node.group = m.group;
    }
  }

  for (const ref of refs) ensureNode(ref.id, ref.line);

  for (const [nodeId, section] of parsedDetails) {
    if (!nodesById.has(nodeId)) {
      errors.push({
        line: section.line - 1,
        message: `Detail section "## ${nodeId}" references undeclared node "${nodeId}" in graph "${graph.id}"`,
      });
    }
  }

  for (const node of graph.nodes) {
    if (node.group && !groupsById.has(node.group)) {
      errors.push({
        line: node.line,
        message: `Node "${node.id}" references nonexistent group "${node.group}" in graph "${graph.id}"`,
      });
    }
  }

  for (const edge of graph.edges) {
    for (const end of [edge.source, edge.target]) {
      if (!nodesById.has(end)) {
        errors.push({
          line: edge.line,
          message: `Edge references undeclared node "${end}" in graph "${graph.id}"${didYouMean(end, known())}`,
        });
      }
    }
  }
}

function buildOutline(toc, views) {
  const entries = [
    ...toc.map((hd) => ({
      type: "heading",
      id: hd.id,
      level: hd.level,
      text: hd.text,
      line: hd.line,
      children: [],
    })),
    ...views.map((v) => ({
      type: "view",
      id: v.id,
      viewType: v.type,
      title: v.title,
      line: v.line,
      groups: v.groups ?? [],
      itemIds: v.itemIds,
    })),
  ].sort((a, b) => a.line - b.line);

  const root = [];
  const stack = [];
  for (const entry of entries) {
    if (entry.type === "heading") {
      while (stack.length > 0 && stack.at(-1).level >= entry.level) stack.pop();
      (stack.at(-1)?.children ?? root).push(entry);
      stack.push(entry);
    } else {
      (stack.at(-1)?.children ?? root).push(entry);
    }
  }
  return root;
}

function emptyDoc(meta) {
  return {
    meta,
    blocks: [],
    graphsById: new Map(),
    toc: [],
    headings: [],
    assets: [],
    errors: [],
    items: new Map(),
    edges: [],
    views: [],
    viewsById: new Map(),
    outline: [],
    links: [],
    isHtml: false,
    hasMarkdownScript: false,
  };
}

export function parseAtlas(input) {
  const raw = String(input ?? "");
  const titleMatch = HTML_TITLE_RE.exec(raw);
  const htmlTitle = titleMatch ? titleMatch[1].trim() : "";
  const fallbackMeta = {
    title: htmlTitle || "Atlas",
    subtitle: "",
    mode: "read",
    theme: "auto",
    focus: "",
    source: "",
    parent: null,
  };
  const doc = emptyDoc(fallbackMeta);
  const { errors, blocks, assets } = doc;

  let markdown = raw;
  let baseLine = 1;
  const scriptMatch = SCRIPT_MD_RE.exec(raw);
  if (scriptMatch) {
    doc.isHtml = true;
    doc.hasMarkdownScript = true;
    const openTagEnd = raw.indexOf(">", scriptMatch.index) + 1;
    baseLine = countNewlines(raw.slice(0, openTagEnd)) + 1;
    markdown = scriptMatch[1];
  } else if (HTML_HINT_RE.test(raw)) {
    doc.isHtml = true;
    errors.push({ line: 1, message: 'Missing <script type="text/markdown"> block' });
    return doc;
  }

  if (!markdown.trim()) {
    errors.push({ line: baseLine, message: "Empty Markdown content" });
    return doc;
  }

  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const { meta: fm, metaLines, nextIndex } = parseFrontmatter(lines, baseLine, errors);
  const meta = {
    title: fm.title || "",
    subtitle: fm.subtitle || "",
    mode: fm.mode || "read",
    theme: fm.theme || "auto",
    focus: fm.focus || "",
    source: fm.source || "",
    parent: parseParent(fm.parent),
  };
  doc.meta = meta;

  const state = {
    errors,
    assets,
    links: [],
    decls: [],
    graphParts: new Map(),
    timelineRefs: [],
    metaLines,
  };
  const slugSeen = new Map();
  let proseLines = [];
  let proseStartLine = baseLine + nextIndex;
  let open = null;

  const flushProse = () => {
    const text = proseLines.join("\n").trim();
    if (text) blocks.push({ type: "prose", markdown: text, line: proseStartLine });
    proseLines = [];
  };
  const pushProse = (rawLine, lineNo) => {
    if (proseLines.length === 0) proseStartLine = lineNo;
    proseLines.push(rawLine);
  };
  const closeDirective = () => {
    const parse = DIRECTIVE_PARSERS[open.type];
    if (!parse) {
      errors.push({
        line: open.line,
        message: `Unknown directive "::: ${open.type}" (supported: ${Object.keys(DIRECTIVE_PARSERS).join(", ")})`,
      });
      return;
    }
    const block = parse(open.args, open.lines, open.line, open.line + 1, state);
    if (block) blocks.push(block);
  };

  for (const ln of scanLines(lines.slice(nextIndex), baseLine + nextIndex)) {
    const { raw: rawLine, trimmed, lineNo, fence } = ln;

    if (open?.fenced) {
      if (fence === "close") {
        const block = parseMermaidBlock(open.args, open.lines, open.line, open.line + 1, state);
        if (block) blocks.push(block);
        open = null;
      } else {
        open.lines.push(rawLine);
      }
      continue;
    }
    if (open) {
      if (!fence && trimmed === ":::") {
        closeDirective();
        open = null;
      } else {
        open.lines.push(rawLine);
      }
      continue;
    }

    const mermaidFence =
      fence === "open" ? /^(?:`{3,}|~{3,})\s*mermaid(?:\s+(.*))?$/i.exec(trimmed) : null;
    if (mermaidFence) {
      flushProse();
      open = {
        type: "mermaid",
        fenced: true,
        args: (mermaidFence[1] || "").trim(),
        line: lineNo,
        lines: [],
      };
      continue;
    }
    if (fence) {
      pushProse(rawLine, lineNo);
      continue;
    }

    const dirMatch = /^:::\s*([a-zA-Z0-9_-]+)(?:\s+(.*))?$/.exec(trimmed);
    if (dirMatch) {
      flushProse();
      open = {
        type: dirMatch[1].toLowerCase(),
        args: (dirMatch[2] || "").trim(),
        line: lineNo,
        lines: [],
      };
      continue;
    }

    if (trimmed === ":::") {
      errors.push({ line: lineNo, message: 'Unexpected closing ":::" with no open directive' });
      continue;
    }

    const headingMatch = /^(#{1,6})\s+(.+?)\s*#*$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const { id, text } = headingId(headingMatch[2].trim(), slugSeen);
      if (level === 1 && !meta.title) meta.title = text;
      doc.headings.push({ level, text, id, line: lineNo });
      if (level >= TOC_LEVELS.min && level <= TOC_LEVELS.max) {
        doc.toc.push({ level, text, id, line: lineNo });
      }
    }

    scanMarkdownRefs(rawLine, lineNo, state);
    pushProse(rawLine, lineNo);
  }

  if (open?.fenced) {
    errors.push({ line: open.line, message: "Unclosed ```mermaid code block" });
    const block = parseMermaidBlock(open.args, open.lines, open.line, open.line + 1, state);
    if (block) blocks.push(block);
  } else if (open) {
    errors.push({ line: open.line, message: `Unclosed ::: ${open.type} block (missing :::)` });
    closeDirective();
  }
  flushProse();

  if (!meta.title) meta.title = htmlTitle || "Atlas";
  buildRegistry(doc, state);
  return doc;
}
