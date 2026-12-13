// A tiny static server for the built demo, and a Chromium launcher.
import { createServer, type Server } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { chromium, type Browser } from "playwright-core";
import { findChromium } from "../../site-look/src/chromium";
import { OUT, buildDemo } from "../scripts/build-demo";

const TYPES: Record<string, string> = {
  ".html": "text/html", ".css": "text/css",
  ".js": "text/javascript", ".svg": "image/svg+xml",
  ".glb": "model/gltf-binary", ".webm": "video/webm",
};

export interface Site { url: string; hits: string[]; close: () => void }

export async function serve(): Promise<Site> {
  await buildDemo();
  const hits: string[] = [];
  const server: Server = createServer(async (req, res) => {
    const path = (req.url ?? "/").split("?")[0]!;
    hits.push(path);
    try {
      const body = await readFile(join(OUT, path === "/" ?
        "index.en.html" : path));
      res.writeHead(200, { "content-type":
        TYPES[extname(path)] ?? "application/octet-stream" });
      res.end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const port = (server.address() as { port: number }).port;
  return { url: `http://127.0.0.1:${port}`, hits, close: () => server.close() };
}

export const launch = (): Promise<Browser> => chromium.launch({
  ...(findChromium() ? { executablePath: findChromium()! } : {}),
  args: ["--use-gl=angle", "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader", "--no-sandbox"],
});

// Makes WebGL missing, as on an old or locked-down browser.
export const NO_WEBGL = `
const g = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (t, ...a) {
  return /webgl/.test(t) ? null : g.call(this, t, ...a);
};`;
