// Review helper: bundles the units once, serves a page, opens it in
// Chromium (fake camera on request). Test support only.
import { createServer, type Server } from "node:http";
import { build } from "esbuild";
import { chromium, type Browser, type Page } from "playwright-core";
import { findChromium } from "../../../../site-look/src/chromium";

export const ENV = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 1 };

export interface Lab { open: (body: string, q?: string) => Promise<Page>;
  close: () => Promise<void> }

export async function startLab(camera = false): Promise<Lab> {
  const out = await build({
    entryPoints: [new URL("./entry.ts", import.meta.url).pathname],
    bundle: true, format: "iife", globalName: "Fx", write: false,
    target: "es2022", platform: "browser", logLevel: "error" });
  const js = out.outputFiles[0]!.text;
  let body = "";
  const server: Server = createServer((req, res) => {
    if ((req.url ?? "").startsWith("/main.js")) {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else {
      res.writeHead(200, { "content-type": "text/html" }).end(
        `<!doctype html><meta charset=utf-8><body style="margin:0">` +
        `${body}<script src=/main.js></script>`);
    }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const port = (server.address() as { port: number }).port;
  const exe = findChromium();
  const browser: Browser = await chromium.launch({
    ...(exe ? { executablePath: exe } : {}),
    args: ["--no-sandbox", ...(camera ? ["--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream"] : [])] });
  return {
    async open(html, q = "") {
      body = html;
      const page = await (await browser.newContext({
        viewport: { width: 900, height: 700 } })).newPage();
      await page.goto(`http://127.0.0.1:${port}/${q}`);
      return page;
    },
    async close() { await browser.close(); server.close(); },
  };
}
