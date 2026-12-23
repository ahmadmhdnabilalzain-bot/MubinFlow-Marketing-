// A page with chosen source modules bundled into it, for the audit
// tests: `window.L` holds what the entry exports.
import { createServer, type Server } from "node:http";
import { build } from "esbuild";
import type { Browser, BrowserContextOptions, Page } from "playwright-core";
import { fileURLToPath } from "node:url";
import { launch } from "./serve";

const SRC = fileURLToPath(new URL("../src", import.meta.url));

export const ENV = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1280, dpr: 1 };

export interface Lab {
  open(html: string, o?: BrowserContextOptions): Promise<Page>;
  close(): Promise<void>;
}

export async function lab(entry: string): Promise<Lab> {
  const out = await build({
    stdin: { contents: entry, resolveDir: SRC, loader: "ts" },
    bundle: true, format: "iife", globalName: "L", write: false,
    target: "es2022", platform: "browser", logLevel: "error",
    loader: { ".json": "json" },
  });
  const js = out.outputFiles[0]!.text;
  let body = "";
  const server: Server = createServer((req, res) => {
    const main = req.url === "/main.js";
    res.writeHead(200, { "content-type":
      main ? "text/javascript" : "text/html" });
    res.end(main ? js : "<!doctype html><meta charset=utf-8>" +
      `<body style="margin:0">${body}<script src=/main.js></script>`);
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const port = (server.address() as { port: number }).port;
  const browser: Browser = await launch();
  return {
    async open(html, o = {}) {
      body = html;
      const ctx = await browser.newContext({
        viewport: { width: 900, height: 700 }, ...o });
      const page = await ctx.newPage();
      await page.goto(`http://127.0.0.1:${port}/`);
      return page;
    },
    async close() { await browser.close(); server.close(); },
  };
}
