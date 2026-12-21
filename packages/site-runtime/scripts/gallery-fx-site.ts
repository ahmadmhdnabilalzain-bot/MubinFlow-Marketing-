// A local page for the gallery effects: twelve UAE pictures in one of
// three modes, a bundle of the real module, pictures that load slowly.
import { createServer, type Server } from "node:http";
import { build } from "esbuild";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const ENTRY = join(HERE, "gallery-fx-entry.ts");

export const SHOTS: Array<[string, number]> = [
  ["Marina villa, Dubai", 1.25], ["Corniche cafe, Abu Dhabi", 0.75],
  ["Al Quoz studio, Dubai", 1.5], ["Jumeirah salon, Dubai", 1],
  ["Sharjah bakery", 0.66], ["Yas Island clinic, Abu Dhabi", 1.33],
  ["Deira spice stall, Dubai", 1.1], ["Business Bay office, Dubai", 0.8],
  ["Ajman workshop", 1.6], ["Ras Al Khaimah resort", 1],
  ["Fujairah dive shop", 0.9], ["Al Ain dates farm", 1.4],
];
const GROUPS = ["Homes", "Cafes", "Clinics", "Shops"];
const W = 400;
let BASE = "/";
const fig = (i: number) => {
  const [label, r] = SHOTS[i]!;
  return `<figure><button type="button"><img src="${BASE}img/${i}.svg" ` +
    `alt="${label}" width="${W}" height="${Math.round(W * r)}"></button>` +
    `<figcaption>${label}</figcaption></figure>`;
};
const CSS = `body{margin:0;font:16px system-ui;background:#f6f1e8;
color:#1b1b1b;padding:16px}ul{list-style:none;margin:0;padding:0}
[data-fx-root]:not([data-fx-ready]){visibility:hidden}
img{display:block;width:100%;height:auto}figure{margin:0}
button{all:unset;display:block;cursor:pointer}
button:focus-visible{outline:3px solid #0a6;outline-offset:2px}
figcaption{height:28px;line-height:28px;font-size:14px;
white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fx-grid{display:grid;gap:16px;
grid-template-columns:repeat(auto-fill,minmax(160px,1fr))}
.fx-panels{display:flex;gap:8px;min-height:360px}
.fx-panel{background:#fff;overflow:hidden;flex:1 1 0}
.fx-panel>button{padding:12px 16px;font-weight:600}
.fx-body{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:8px}
.fx-body figure{min-width:0}
@media(max-width:600px){.fx-panels{flex-direction:column;min-height:0}
.fx-panel{flex:none}}
.fx-stage{position:fixed;inset:0;background:rgba(0,0,0,.8);z-index:9}
.fx-stage figure{background:#fff}.fx-close{position:fixed;top:12px;right:12px;
background:#fff;padding:8px 14px;border-radius:6px}`;

export function pageHtml(mode: string, dir = "ltr", base = "/"): string {
  BASE = base;
  const attrs = `data-fx-root data-fx-mode="${mode}"`;
  const lis = SHOTS.map((_, i) => `<li data-fx-item>${fig(i)}</li>`).join("");
  const sets = GROUPS.map((g, k) =>
    `<section class="fx-panel"><button type="button">${g}</button>` +
    `<div class="fx-body">${[0, 1, 2].map((j) => fig(k * 3 + j)).join("")}` +
    `</div></section>`).join("");
  const body = mode === "masonry"
    ? `<ul class="fx-masonry" ${attrs}>${lis}</ul>`
    : mode === "expand" ? `<ul class="fx-grid" ${attrs}>${lis}</ul>`
    : `<div class="fx-panels" ${attrs}>${sets}</div>`;
  return `<!doctype html><html lang="${dir === "rtl" ? "ar" : "en"}" ` +
    `dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" ` +
    `content="width=device-width,initial-scale=1"><title>Gallery effects` +
    `</title><style>${CSS}</style></head><body>${body}` +
    `<script src="${base}gallery-fx.js"></script></body></html>`;
}

export const bundle = async (): Promise<string> => (await build({
  entryPoints: [ENTRY], bundle: true, format: "iife", write: false,
  target: "es2022", platform: "browser",
})).outputFiles[0]!.text;

export const svg = (i: number) => {
  const [label, r] = SHOTS[i]!, h = Math.round(W * r), hue = i * 29;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" ` +
    `viewBox="0 0 ${W} ${h}"><rect width="${W}" height="${h}" ` +
    `fill="hsl(${hue} 55% 62%)"/><circle cx="${W * 0.7}" cy="${h * 0.3}" ` +
    `r="${W * 0.14}" fill="hsl(${hue + 40} 70% 82%)"/><text x="20" ` +
    `y="${h - 24}" font-size="26" fill="#fff">${label}</text></svg>`;
};

export interface Site { url: string; close: () => void; delay: number }
export async function serveGallery(delay = 250): Promise<Site> {
  const js = await bundle();
  const server: Server = createServer((req, res) => {
    const u = new URL(req.url ?? "/", "http://x");
    if (u.pathname === "/gallery-fx.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else if (u.pathname.startsWith("/img/")) {
      const i = Number(u.pathname.slice(5).replace(".svg", ""));
      setTimeout(() => res.writeHead(200, { "content-type":
        "image/svg+xml" }).end(svg(i)), delay);
    } else {
      res.writeHead(200, { "content-type": "text/html" }).end(
        pageHtml(u.searchParams.get("mode") ?? "masonry",
          u.searchParams.get("dir") ?? "ltr"));
    }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const port = (server.address() as { port: number }).port;
  return { url: `http://127.0.0.1:${port}`, delay,
    close: () => server.close() };
}
