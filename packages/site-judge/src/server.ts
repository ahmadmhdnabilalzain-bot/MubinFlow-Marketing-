// A static server on 127.0.0.1 for a built site folder.
import { createServer, type Server } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import type { AddressInfo } from "node:net";

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript",
  ".mjs": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".glb": "model/gltf-binary", ".woff2": "font/woff2",
  ".mp4": "video/mp4", ".wasm": "application/wasm",
};

export interface Served { url: string; close: () => Promise<void> }

async function pick(root: string, path: string): Promise<string | null> {
  let said: string;
  try { said = decodeURIComponent(path); } catch { return null; }
  const clean = normalize(said)
    .replace(/^(\.\.[/\\])+/, "");
  let file = join(root, clean);
  // a sibling folder shares the start of the name: ask for the slash
  if (!resolve(file).startsWith(root + sep) && resolve(file) !== root) {
    return null;
  }
  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    await stat(file);
    return file;
  } catch { return null; }
}

export async function serve(dir: string): Promise<Served> {
  const root = resolve(dir);
  const srv: Server = createServer(async (req, res) => {
    const u = new URL(req.url ?? "/", "http://x");
    const file = await pick(root, u.pathname);
    if (!file) { res.writeHead(404).end("not found"); return; }
    const body = await readFile(file);
    res.writeHead(200, { "content-type":
      TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
  });
  await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
  const port = (srv.address() as AddressInfo).port;
  return { url: `http://127.0.0.1:${port}/`,
    close: () => new Promise((ok) => { srv.close(() => ok()); }) };
}
