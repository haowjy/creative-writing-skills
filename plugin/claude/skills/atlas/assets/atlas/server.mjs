/**
 * The viewer's server side, for any dev server: what a request path under `/atlas/` gets.
 *   /atlas/                  index.html
 *   /atlas/<engine file>     js/, styles/, vendor/ of this directory
 *   /atlas/atlas.config.mjs    the project's config file, whatever it is called on disk
 *   /atlas/tokens.css        the project's colors, built from its token files (tokens.mjs)
 *   /atlas/repo/<path>       a repo file as text (or an image), or a directory as JSON
 *   POST /atlas/positions    rewrites `%% at` lines on a git-tracked page under pagesDir
 * Repo paths are served only if git tracks them (or, for the pages directory, lists them as
 * new and not ignored), so `.env`, ignored files and `node_modules` are never served; a symlink
 * is followed only if its target would be served too.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { globRegExp, parsePage, positionLines, replacePositionLines } from "./js/pages.js";
import { readTokens, tokenSource } from "./tokens.mjs";

export const ENTRY = "/atlas/";
const ENGINE_DIR = path.dirname(fileURLToPath(import.meta.url));

const ENGINE_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
};
const TEXT_TYPES = { ".md": "text/markdown; charset=utf-8", ".css": "text/css; charset=utf-8" };
const IMAGE_TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
};
/** Engine files the browser may load; the example, check and server code stay out. */
const ENGINE_FILES =
  /^\/(?:index\.html|js\/[\w.-]+\.js|styles\/[\w.-]+\.css|vendor\/[\w.-]+\.(?:css|js))$/;
const REFRESH_MS = 2000;
const MAX_COORD = 1_000_000;

/**
 * Loads the config at `configFile` and returns `handle(rawPath) → Response`, a plain
 * { status, headers, file?, body? } the caller writes. `rawPath` is the request path without its query.
 */
export async function createAtlasServer(configFile) {
  const config = (
    await import(
      /* @vite-ignore */ `${pathToFileURL(path.resolve(configFile)).href}?t=${Date.now()}`
    )
  ).default;
  const root = fs.realpathSync(path.resolve(path.dirname(configFile), config.root ?? "."));
  const docs = (config.docs ?? []).map(globRegExp);
  const pagesDir = config.pagesDir;

  let listed = { at: 0, gitTracked: new Set(), files: new Set(), dirs: new Map() };
  /** Tracked files, plus untracked unignored ones under the pages directory so a new page opens before it is added. */
  function tracked() {
    if (Date.now() - listed.at < REFRESH_MS) return listed;
    const git = (...args) =>
      execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
        .split("\0")
        .filter(Boolean);
    const gitTracked = new Set(git("ls-files", "-z"));
    const files = new Set([
      ...gitTracked,
      ...git("ls-files", "-z", "--others", "--exclude-standard", "--", pagesDir),
    ]);
    const dirs = new Map();
    for (const file of files) {
      const parts = file.split("/");
      for (let i = 1; i < parts.length; i++) {
        const dir = parts.slice(0, i).join("/");
        if (!dirs.has(dir)) dirs.set(dir, new Map());
        dirs.get(dir).set(parts[i], i + 1 < parts.length);
      }
    }
    listed = { at: Date.now(), gitTracked, files, dirs };
    return listed;
  }

  const showable = (repoPath) =>
    config.serveSource !== false ||
    repoPath.startsWith(`${pagesDir}/`) ||
    docs.some((re) => re.test(repoPath));
  const reject = {
    status: 403,
    headers: { "content-type": "text/plain; charset=utf-8" },
    body: "Not served",
  };
  const missing = {
    status: 404,
    headers: { "content-type": "text/plain; charset=utf-8" },
    body: "Not found",
  };
  const hardened = { "cache-control": "no-cache", "x-content-type-options": "nosniff" };

  function repoResponse(repoPath) {
    const { files, dirs } = tracked();
    if (!showable(repoPath) && !dirs.has(repoPath)) return missing;
    if (dirs.has(repoPath) && !files.has(repoPath)) {
      const entries = [...dirs.get(repoPath)]
        .filter(([name, dir]) =>
          dir
            ? config.serveSource !== false ||
              [...files].some((f) => f.startsWith(`${repoPath}/${name}/`) && showable(f))
            : showable(`${repoPath}/${name}`),
        )
        .map(([name, dir]) => ({ name, dir }))
        .sort((a, b) => Number(b.dir) - Number(a.dir) || a.name.localeCompare(b.name));
      if (!showable(repoPath) && !entries.length) return missing;
      return {
        status: 200,
        headers: { ...hardened, "content-type": "application/json; charset=utf-8" },
        body: JSON.stringify(entries),
      };
    }
    if (!files.has(repoPath)) return missing;
    // A symlink must not lead out of the repo or to a file that isn't served.
    let real;
    try {
      real = fs.realpathSync(path.join(root, repoPath));
    } catch {
      return missing;
    }
    const realPath = path.relative(root, real).split(path.sep).join("/");
    if (
      real !== root &&
      (/^\.\.(\/|$)/.test(realPath) || !files.has(realPath) || !showable(realPath))
    )
      return reject;
    if (!fs.statSync(real).isFile()) return missing;
    const image = IMAGE_TYPES[path.extname(repoPath).toLowerCase()];
    // Text is served as plain text (Markdown as Markdown, CSS for the viewer's stylesheet link), never as HTML or SVG, and sandboxed.
    const type = image ?? TEXT_TYPES[path.extname(repoPath)] ?? "text/plain; charset=utf-8";
    if (!image && isBinary(real))
      return {
        status: 415,
        headers: { "content-type": "text/plain; charset=utf-8" },
        body: "Not a text file",
      };
    return {
      status: 200,
      headers: { ...hardened, "content-type": type, "content-security-policy": "sandbox" },
      file: real,
    };
  }

  function tokenSheet() {
    let css;
    try {
      const source = tokenSource(config, root);
      ({ css } = readTokens(source.root, source.tokens));
    } catch (error) {
      return {
        status: 500,
        headers: { "content-type": "text/plain; charset=utf-8" },
        body: `The token files didn't read: ${error.message}`,
      };
    }
    return {
      status: 200,
      headers: { ...hardened, "content-type": ENGINE_TYPES[".css"] },
      body: css,
    };
  }

  function savePositionsResponse(rawBody, headers = {}) {
    const fail = (status, message) => ({
      status,
      headers: { ...hardened, "content-type": "text/plain; charset=utf-8" },
      body: message,
    });
    const host = typeof headers.host === "string" ? headers.host.trim().toLowerCase() : "";
    const origin = typeof headers.origin === "string" ? headers.origin.trim() : "";
    let originHost = null;
    if (origin) {
      try {
        const parsed = new URL(origin);
        if (parsed.protocol === "http:" || parsed.protocol === "https:") {
          originHost = parsed.host.toLowerCase();
        }
      } catch {
        originHost = null;
      }
    }
    if (!host || !originHost || originHost !== host) {
      return fail(403, "Origin must match this server.");
    }
    const contentType = String(headers["content-type"] ?? "")
      .split(";")[0]
      .trim()
      .toLowerCase();
    if (contentType !== "application/json") {
      return fail(415, "Content-Type must be application/json.");
    }
    let payload;
    try {
      payload = JSON.parse(rawBody || "");
    } catch {
      return fail(400, "Invalid JSON body.");
    }
    const repoPath = payload?.path;
    if (
      typeof repoPath !== "string" ||
      !repoPath ||
      /(^|\/)\.\.?(\/|$)|\\|\0/.test(repoPath) ||
      !repoPath.startsWith(`${pagesDir}/`) ||
      !repoPath.endsWith(".md")
    ) {
      return fail(403, `Only pages under ${pagesDir}/ can be saved.`);
    }
    const { gitTracked } = tracked();
    if (!gitTracked.has(repoPath)) {
      return fail(403, `Page ${repoPath} is not tracked by git.`);
    }
    let real;
    try {
      real = fs.realpathSync(path.join(root, repoPath));
    } catch {
      return missing;
    }
    const realPath = path.relative(root, real).split(path.sep).join("/");
    if (
      real === root ||
      /^\.\.(\/|$)/.test(realPath) ||
      !realPath.startsWith(`${pagesDir}/`) ||
      !gitTracked.has(realPath) ||
      !fs.statSync(real).isFile()
    ) {
      return fail(403, `Page ${repoPath} cannot be written.`);
    }
    const text = fs.readFileSync(real, "utf8");
    const page = parsePage(text);
    if (page.mermaid?.type !== "flowchart") {
      return fail(400, `Page ${repoPath} does not have a flowchart mermaid block.`);
    }
    const rawPositions = payload?.positions;
    const rawEntries = Array.isArray(rawPositions)
      ? rawPositions
      : rawPositions && typeof rawPositions === "object"
        ? Object.entries(rawPositions)
        : null;
    if (!rawEntries?.length) {
      return fail(400, "No box positions provided.");
    }
    const nodeIds = new Set(page.mermaid.nodes.map((n) => n.id));
    const entries = [];
    const seen = new Set();
    for (const [id, pos] of rawEntries) {
      if (typeof id !== "string" || !nodeIds.has(id)) {
        return fail(400, `Box "${id}" is not declared on ${repoPath}.`);
      }
      if (seen.has(id)) {
        return fail(400, `Duplicate box position for "${id}".`);
      }
      if (
        !pos ||
        !Number.isFinite(pos.x) ||
        !Number.isFinite(pos.y) ||
        Math.abs(pos.x) > MAX_COORD ||
        Math.abs(pos.y) > MAX_COORD
      ) {
        return fail(400, `Invalid coordinates for box "${id}".`);
      }
      seen.add(id);
      entries.push([id, { x: pos.x, y: pos.y }]);
    }
    const missingSaved = page.mermaid.positions
      .map((p) => p.id)
      .filter((id) => nodeIds.has(id) && !seen.has(id));
    if (missingSaved.length) {
      return fail(
        400,
        `Positions must include every currently saved box (missing: ${missingSaved.join(", ")}).`,
      );
    }
    const lines = positionLines(entries);
    const updated = replacePositionLines(text, lines, page.mermaid);
    if (updated === null) {
      return fail(400, `Page ${repoPath} has no closed mermaid block.`);
    }
    fs.writeFileSync(real, updated, "utf8");
    return {
      status: 200,
      headers: { ...hardened, "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ ok: true, lines }),
    };
  }

  return function handle(rawPath, options = {}) {
    let pathname;
    try {
      pathname = decodeURIComponent(rawPath);
    } catch {
      return reject;
    }
    const method = options.method ?? "GET";
    if (pathname === ENTRY.slice(0, -1)) return { status: 302, headers: { location: ENTRY } };
    if (!pathname.startsWith(ENTRY)) return null;
    // A path that climbs, or hides a separator, is refused whatever it names.
    if (/(^|\/)\.\.?(\/|$)|\\|\0/.test(pathname)) return reject;
    const rest = pathname.slice(ENTRY.length - 1);
    if (method === "POST") {
      if (rest === "/positions") return savePositionsResponse(options.body, options.headers);
      return {
        status: 405,
        headers: { ...hardened, "content-type": "text/plain; charset=utf-8" },
        body: "Method not allowed",
      };
    }
    if (method !== "GET" && method !== "HEAD") {
      return {
        status: 405,
        headers: { ...hardened, "content-type": "text/plain; charset=utf-8" },
        body: "Method not allowed",
      };
    }
    if (rest === "/") return engineFile("/index.html");
    if (rest === "/atlas.config.mjs")
      return {
        status: 200,
        headers: { ...hardened, "content-type": ENGINE_TYPES[".mjs"] },
        file: path.resolve(configFile),
      };
    if (rest === "/tokens.css") return tokenSheet();
    if (rest.startsWith("/repo/")) {
      const repoPath = rest.slice("/repo/".length).replace(/\/$/, "");
      return repoPath ? repoResponse(repoPath) : missing;
    }
    return ENGINE_FILES.test(rest) ? engineFile(rest) : missing;
  };
}

/**
 * The page's scripts come from itself and the pinned CDN, so a script or handler inside rendered Markdown
 * (`<img onerror>`) never runs. Inline styles stay allowed: Mermaid and React Flow set them.
 */
const PAGE_CSP = [
  "default-src 'none'",
  "script-src 'self' https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join("; ");

function engineFile(rest) {
  const headers = {
    "cache-control": "no-cache",
    "x-content-type-options": "nosniff",
    "content-type": ENGINE_TYPES[path.extname(rest)] ?? "text/plain",
  };
  if (rest === "/index.html") headers["content-security-policy"] = PAGE_CSP;
  return { status: 200, headers, file: path.join(ENGINE_DIR, rest) };
}

/** A NUL byte in the first 8 KB: the file is not text. */
function isBinary(file) {
  const fd = fs.openSync(file, "r");
  try {
    const buffer = Buffer.alloc(8192);
    return buffer.subarray(0, fs.readSync(fd, buffer, 0, buffer.length, 0)).includes(0);
  } finally {
    fs.closeSync(fd);
  }
}

/** Reads a UTF-8 request body up to `maxBytes`, rejecting oversized payloads. */
export function readRequestBody(req, maxBytes = 256 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let done = false;
    req.on("data", (chunk) => {
      if (done) return;
      size += chunk.length;
      if (size > maxBytes) {
        done = true;
        reject(new Error("Request body too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (!done) {
        done = true;
        resolve(Buffer.concat(chunks).toString("utf8"));
      }
    });
    req.on("error", (err) => {
      if (!done) {
        done = true;
        reject(err);
      }
    });
  });
}

/** Writes a handle() response to a Node response. */
export function send(req, res, result) {
  res.statusCode = result.status;
  for (const [name, value] of Object.entries(result.headers)) res.setHeader(name, value);
  if (result.file && req.method !== "HEAD") {
    const stream = fs.createReadStream(result.file);
    // The file can vanish between the check and the read.
    stream.on("error", () => res.destroy());
    stream.pipe(res);
  } else res.end(req.method === "HEAD" ? undefined : result.body);
}
