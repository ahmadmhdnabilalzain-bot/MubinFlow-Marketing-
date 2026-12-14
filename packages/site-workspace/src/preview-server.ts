// A small static server for the previews, for the tools only: it
// answers GET and HEAD, serves a file of one preview's folder and
// nothing else, lists no folder and makes no page up. It listens on
// an internal address; it is not the client's staging.
import { createServer, type Server } from "node:http";
import { lstatSync, createReadStream, realpathSync } from "node:fs";
import path from "node:path";
import type { PreviewStore } from "./previews";

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif",
  ".avif": "image/avif", ".ico": "image/x-icon", ".txt": "text/plain",
  ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf",
  ".wasm": "application/wasm", ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json", ".mp4": "video/mp4", ".webm": "video/webm",
  ".map": "application/json", ".xml": "application/xml",
};

const HEADERS = { "cache-control": "no-store",
  "x-content-type-options": "nosniff", "referrer-policy": "no-referrer",
  "x-robots-tag": "noindex, nofollow" };

/** The file of a request path `/<id>/<rest>`, or a status. */
export function fileOf(store: PreviewStore, url: string):
  { file: string } | { status: number } {
  let p: string;
  try { p = decodeURIComponent(url.split(/[?#]/)[0] ?? ""); } catch {
    return { status: 400 };
  }
  if (p.includes("\0") || p.includes("\\")) return { status: 400 };
  const [, id = "", ...rest] = p.split("/");
  const site = store.siteDir(id);
  if (site === null) return { status: 404 };
  if (rest.some((s) => s === ".." || s === ".")) return { status: 400 };
  const rel = rest.join("/");
  const want = path.join(site, rel === "" || rel.endsWith("/")
    ? `${rel}index.html` : rel);
  try {
    const real = realpathSync(want);
    const root = realpathSync(site);
    if (!real.startsWith(`${root}${path.sep}`)) return { status: 404 };
    return lstatSync(real).isFile() ? { file: real } : { status: 404 };
  } catch { return { status: 404 }; }
}

export type PreviewServer = { listen(): Promise<{ port: number }>;
  close(): Promise<void>; server: Server };

/** The server over a store, on `host:port` (port 0 picks one). */
export function previewServer(store: PreviewStore, host: string,
  port: number): PreviewServer {
  const server = createServer((req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { ...HEADERS, allow: "GET, HEAD" }).end();
      return;
    }
    const f = fileOf(store, req.url ?? "/");
    if ("status" in f) { res.writeHead(f.status, HEADERS).end(); return; }
    const type = TYPES[path.extname(f.file).toLowerCase()]
      ?? "application/octet-stream";
    res.writeHead(200, { ...HEADERS, "content-type": type });
    if (req.method === "HEAD") { res.end(); return; }
    createReadStream(f.file).on("error", () => res.destroy()).pipe(res);
  });
  return {
    server,
    listen: () => new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(port, host, () => {
        const a = server.address();
        resolve({ port: typeof a === "object" && a ? a.port : port });
      });
    }),
    close: () => new Promise((resolve) => {
      server.close(() => resolve());
      server.closeAllConnections();
    }),
  };
}
