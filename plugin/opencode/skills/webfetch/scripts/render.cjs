#!/usr/bin/env node
// Render a URL in a real headless browser (JavaScript executed) and print the
// rendered HTML to stdout. A persistent profile per site keeps cookies, so a
// Cloudflare clearance solved once is reused on later fetches.
//
// Usage: render.cjs <url> <profile-dir> [timeout-ms]
//        render.cjs --check                 (exit 0 if Playwright + Chromium are available)
// stdout: rendered HTML      stderr: "status=<code>" + diagnostics
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execSync } = require("child_process");

function loadPlaywright() {
  try {
    return require("playwright");
  } catch {}
  const dataHome = process.env.XDG_DATA_HOME || path.join(os.homedir(), ".local", "share");
  const candidates = [
    path.join(dataHome, "webfetch", "playwright", "node_modules", "playwright"),
  ];
  try {
    const root = execSync("npm root -g", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    if (root) {
      candidates.push(
        path.join(root, "playwright"),
        path.join(root, "playwright-core"),
        path.join(root, "@playwright", "cli", "node_modules", "playwright"),
      );
    }
  } catch {}
  for (const mod of candidates) {
    try {
      return require(mod);
    } catch {}
  }
  throw new Error("playwright not installed (run ./scripts/install --browsers)");
}

if (process.argv[2] === "--check") {
  try {
    const pw = loadPlaywright();
    const exe = pw.chromium && pw.chromium.executablePath();
    if (!exe || !fs.existsSync(exe)) {
      console.error("chromium browser binary missing (run ./scripts/install --browsers)");
      process.exit(1);
    }
    process.exit(0);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}

(async () => {
  const [url, profile, timeoutArg] = process.argv.slice(2);
  if (!url || !profile) {
    console.error("usage: render.cjs <url> <profile-dir> [timeout-ms]");
    process.exit(2);
  }
  const timeout = parseInt(timeoutArg || "45000", 10);
  const { chromium } = loadPlaywright();
  const ctx = await chromium.launchPersistentContext(profile, { headless: true });
  try {
    const page = ctx.pages()[0] || (await ctx.newPage());
    const resp = await page.goto(url, { waitUntil: "load", timeout });
    if (resp) console.error(`status=${resp.status()}`);
    // Let late JS content land, but bound the wait.
    try {
      await page.waitForLoadState("networkidle", { timeout: Math.min(timeout, 10000) });
    } catch {}
    process.stdout.write(await page.content());
  } finally {
    await ctx.close();
  }
})().catch((e) => {
  console.error("render error: " + e.message);
  process.exit(1);
});
