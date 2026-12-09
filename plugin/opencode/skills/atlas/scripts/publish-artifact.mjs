import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runCli } from "./cli.mjs";
import { cdn, optional, runtime } from "./init-explainer.mjs";

const assets = fileURLToPath(new URL("../assets/", import.meta.url));

// Files beside index.html that are the agent's, not the page's.
const NOT_PAGE = new Set(["answers.json", "artifact.json"]);

const sri = (bytes) => `sha384-${createHash("sha384").update(bytes).digest("base64")}`;

// Rewrites a page file's <script> tags for the large vendored libraries to load their pinned
// CDN builds, and returns the new HTML with the served paths it no longer needs.
function useCdn(html, pageDir) {
  const names = new Map(Object.entries({ ...runtime, ...optional }));
  const swapped = new Set();
  for (const [source, url] of Object.entries(cdn)) {
    const served = `assets/${names.get(source)}`;
    const tag = `<script src="${served}"></script>`;
    if (!html.includes(tag)) continue;
    const vendored = readFileSync(join(assets, source));
    const local = join(pageDir, served);
    if (existsSync(local) && !readFileSync(local).equals(vendored)) {
      throw new Error(
        `${served} differs from the skill's vendored copy. Run init-explainer.mjs --refresh-assets ${pageDir} first.`,
      );
    }
    html = html.replace(
      tag,
      `<script src="${url}" integrity="${sri(vendored)}" crossorigin="anonymous"></script>`,
    );
    swapped.add(served);
  }
  return { html, swapped };
}

// Writes a copy of each HTML file in the page folder (index.html, history.html) that loads the
// large vendored libraries from their pinned CDN builds, and returns every file to publish as
// { as: served path, path: local file }. The other files publish from the page folder as they are.
export function artifactFiles(pageDir, outDir) {
  const index = join(pageDir, "index.html");
  if (!existsSync(index)) throw new Error(`No page at ${pageDir}: it has no index.html.`);
  if (
    !/<title>[^<]*<\/title>\s*<meta name="claude:search" content="[^"]+"/.test(
      readFileSync(index, "utf8"),
    )
  ) {
    throw new Error(
      'index.html needs <meta name="claude:search" content="..."> right after <title>: two to four plain sentences on what the page is.',
    );
  }

  const out = resolve(outDir);
  mkdirSync(out, { recursive: true });
  const files = [];
  const swapped = new Set();
  const pages = readdirSync(pageDir).filter((name) => name.endsWith(".html"));
  for (const name of ["index.html", ...pages.filter((name) => name !== "index.html").sort()]) {
    const copy = useCdn(readFileSync(join(pageDir, name), "utf8"), pageDir);
    writeFileSync(join(out, name), copy.html);
    files.push({ as: name, path: join(out, name) });
    for (const served of copy.swapped) swapped.add(served);
  }
  for (const entry of readdirSync(pageDir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const path = join(entry.parentPath, entry.name);
    const served = relative(pageDir, path);
    if (pages.includes(served) || swapped.has(served) || NOT_PAGE.has(served)) continue;
    if (served.split("/").some((part) => part.startsWith("."))) continue;
    files.push({ as: served, path: resolve(path) });
  }
  return files;
}

const usage = `Usage:
  node publish-artifact.mjs <page-dir> [<out-dir>]

Prints the files to publish as JSON: [{ "as": served path, "path": local file }].
Each top-level .html file (index.html, history.html) comes from <out-dir> (default: a folder
under the system temp dir), a copy that loads React, ReactDOM, xyflow, ELK and marked from
pinned CDN builds; every other file is the page's own.`;

runCli(import.meta, () => {
  const [pageDir, outDir, ...rest] = process.argv.slice(2);
  if (!pageDir || rest.length || pageDir === "-h" || pageDir === "--help") {
    console.log(usage);
    if (!pageDir || rest.length) process.exitCode = 1;
    return;
  }
  const page = resolve(pageDir);
  const out =
    outDir ??
    join(tmpdir(), "atlas-artifact", createHash("sha1").update(page).digest("hex").slice(0, 12));
  console.log(JSON.stringify(artifactFiles(page, out), null, 2));
});
