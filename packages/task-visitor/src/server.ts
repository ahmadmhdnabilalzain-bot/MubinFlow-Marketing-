// A static server on 127.0.0.1 for a built site. Forms sent to it are
// kept, by visitor, so a goal can be "the form arrived here".
import { createServer, type IncomingMessage } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import type { AddressInfo } from "node:net";
import type { Post } from "./types";

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript",
  ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".woff2": "font/woff2",
};

export interface Served { url: string; posts: Post[];
  close: () => Promise<void> }

async function pick(root: string, path: string): Promise<string | null> {
  let decoded: string;
  try { decoded = decodeURIComponent(path); } catch { return null; }
  const clean = normalize(decoded).replace(/^(\.\.[/\\])+/, "");
  let file = join(root, clean);
  if (!resolve(file).startsWith(`${root}${sep}`)
    && resolve(file) !== root) return null;
  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    await stat(file);
    return file;
  } catch { return null; }
}

async function body(req: IncomingMessage): Promise<string> {
  const parts: Buffer[] = [];
  let size = 0;
  for await (const c of req) {
    size += (c as Buffer).length;
    if (size > 100_000) break;
    parts.push(c as Buffer);
  }
  return Buffer.concat(parts).toString("utf8");
}

const THANKS = "<!doctype html><meta charset=utf-8><title>Received</title>"
  + "<main><h1>Thank you</h1><p>Your form was received.</p></main>";

export async function serve(dir: string): Promise<Served> {
  const root = resolve(dir);
  const posts: Post[] = [];
  const srv = createServer(async (req, res) => {
    const u = new URL(req.url ?? "/", "http://x");
    if (req.method === "POST") {
      const fields = Object.fromEntries(new URLSearchParams(
        await body(req)));
      const visitor = String(req.headers["x-visitor"] ?? "");
      posts.push({ visitor, path: u.pathname, fields });
      res.writeHead(200, { "content-type": TYPES[".html"]! }).end(THANKS);
      return;
    }
    const file = await pick(root, u.pathname);
    if (!file) { res.writeHead(404).end("not found"); return; }
    res.writeHead(200, { "content-type":
      TYPES[extname(file)] ?? "application/octet-stream" })
      .end(await readFile(file));
  });
  await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
  const port = (srv.address() as AddressInfo).port;
  return { url: `http://127.0.0.1:${port}/`, posts,
    close: () => new Promise((ok) => { srv.close(() => ok()); }) };
}
