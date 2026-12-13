import { execFileSync } from "node:child_process";
import { existsSync, realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );

export function runCli(meta, main) {
  const entry = process.argv[1];
  const isMain =
    meta.main ??
    (entry && existsSync(entry) && pathToFileURL(realpathSync(entry)).href === meta.url);
  if (!isMain) return;
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

export function run(tool, args) {
  try {
    return execFileSync(tool, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (error) {
    if (error.code === "ENOENT") throw new Error(`${tool} was not found on PATH.`);
    throw new Error(error.stderr?.trim() || error.message);
  }
}

export function withBrowser(session, temporary, capture) {
  const browser = (...args) => {
    const { success, data, error } = JSON.parse(
      run("agent-browser", ["--session", session, "--json", ...args]),
    );
    if (!success) throw new Error(error || `agent-browser ${args[0]} failed.`);
    return data;
  };
  let result;
  try {
    result = capture(browser);
  } catch (error) {
    // The capture's error is the one worth reporting; a failed close would hide it.
    if (temporary) {
      try {
        browser("close");
      } catch {}
    }
    throw error;
  }
  if (temporary) browser("close");
  return result;
}
