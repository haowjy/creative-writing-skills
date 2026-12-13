/**
 * Dev only: the atlas, served at /atlas/ by the dev server. The production
 * build never includes it (`apply: "serve"`). `configFile` is the project's atlas.config.mjs.
 */
import { createAtlasServer, ENTRY, readRequestBody, send } from "./server.mjs";

/** @param {string} configFile @returns {import("vite").Plugin} */
export function atlasPlugin(configFile) {
  return {
    name: "atlas",
    apply: "serve",
    async configureServer(server) {
      const handle = await createAtlasServer(configFile);
      server.middlewares.use(async (req, res, next) => {
        if (!req.url) return next();
        const pathname = req.url.split(/[?#]/)[0];
        if (!pathname.startsWith(ENTRY) && pathname !== ENTRY.slice(0, -1)) return next();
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
        else next();
      });
    },
  };
}
