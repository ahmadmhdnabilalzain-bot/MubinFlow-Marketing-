// A tiny static server and browser for the page tests.
import { execFileSync } from "node:child_process";
import { createServer, type Server } from "node:http";
import { readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium, type Browser } from "playwright-core";

export const root = resolve(import.meta.dirname, "..");
export const dist = join(root, "dist");
const TYPES: Record<string, string> = { ".html": "text/html",
  ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2" };

export function buildSite(): void {
  execFileSync("pnpm", ["build"], { cwd: root, stdio: "ignore" });
}

export async function start(): Promise<{ url: string; close: () => void;
  browser: Browser }> {
  const srv: Server = createServer((q, r) => {
    let f = join(dist, new URL(q.url ?? "/", "http://x").pathname);
    try {
      if (statSync(f).isDirectory()) f = join(f, "index.html");
      r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "text/plain" });
      r.end(readFileSync(f));
    } catch { r.writeHead(404).end("not found"); }
  });
  await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
  const port = (srv.address() as { port: number }).port;
  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  return { url: `http://127.0.0.1:${port}`, browser,
    close: () => { srv.close(); void browser.close(); } };
}
