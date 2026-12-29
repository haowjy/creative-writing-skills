/*
 * ELK for the check and the layout CLI. The viewer gets it from index.html, whose tag names the
 * file and its hash; the same file is downloaded here once per machine, so both lay a page out alike.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { basename, join } from "node:path";

const page = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const [, url, version, integrity] = page.match(
  /src="([^"]+\/elkjs@([\d.]+)\/[^"]+)"\s+integrity="(sha384-[^"]+)"/,
);

const cache = join(process.env.XDG_CACHE_HOME || join(homedir(), ".cache"), "atlas");
// `.cjs`: the build is a script, which Node would otherwise read as this package's module type.
const file = join(cache, `elk-${version}.cjs`);

async function download() {
  const failed = (why) =>
    new Error(`Atlas needs ELK once per machine, and ${url} didn't arrive: ${why}`);
  const response = await fetch(url).catch((error) => {
    throw failed(error.cause?.message ?? error.message);
  });
  if (!response.ok) throw failed(`HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (`sha384-${createHash("sha384").update(bytes).digest("base64")}` !== integrity)
    throw failed("its contents don't match the hash in index.html");
  mkdirSync(cache, { recursive: true });
  // Renamed into place, so another check never loads half a file.
  const partial = join(cache, `${basename(file)}.${process.pid}`);
  writeFileSync(partial, bytes);
  renameSync(partial, file);
}

export async function loadElk() {
  if (!existsSync(file)) await download();
  return createRequire(import.meta.url)(file);
}
