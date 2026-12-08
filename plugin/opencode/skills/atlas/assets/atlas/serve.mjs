#!/usr/bin/env node
/**
 * Serves the atlas without a dev server of your own: `node tools/atlas/serve.mjs <config> [port]`,
 * then open http://localhost:<port>/atlas/. Same server code as the Vite plugin.
 */
import { createServer } from "node:http";
import { createAtlasServer, ENTRY, readRequestBody, send } from "./server.mjs";

const [configFile, port = "4848"] = process.argv.slice(2);
if (!configFile) {
  console.error("usage: serve.mjs <path to atlas.config.mjs> [port]");
  process.exit(1);
}
const handle = await createAtlasServer(configFile);
// A page on another origin can point its own name at 127.0.0.1 and read what this serves, so only our own host names get an answer.
const hosts = new Set([`localhost:${port}`, `127.0.0.1:${port}`]);
const server = createServer(async (req, res) => {
  if (!hosts.has(req.headers.host)) {
    res.statusCode = 403;
    res.end("Unknown host");
    return;
  }
  const pathname = req.url.split(/[?#]/)[0];
  let body = null;
  if (req.method === "POST" && pathname === `${ENTRY}positions`) {
    try {
      body = await readRequestBody(req);
    } catch (error) {
      res.statusCode = 413;
      res.setHeader("content-type", "text/plain; charset=utf-8");
      res.end(error.message);
      return;
    }
  }
  const result = handle(pathname, { method: req.method, headers: req.headers, body });
  if (result) send(req, res, result);
  else {
    res.statusCode = 404;
    res.end("Not found");
  }
});
server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `Port ${port} is already in use (another atlas server or process is listening on 127.0.0.1:${port}).\nPass another port (e.g. ${Number(port) + 1}) or stop the process using port ${port}.`,
    );
  } else {
    console.error(err.message);
  }
  process.exit(1);
});
server.listen(Number(port), "127.0.0.1", () => console.log(`http://localhost:${port}${ENTRY}`));
