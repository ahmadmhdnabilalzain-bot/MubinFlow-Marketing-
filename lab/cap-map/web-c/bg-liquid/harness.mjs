// Helpers for the capc-bg-liquid proof: a tiny server, Chromium with
// software WebGL2, PNG decoding and the pixel measures.
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";

const here = new URL("./", import.meta.url).pathname;
const root = new URL("../../../../", import.meta.url).pathname;
const req = createRequire(root + "packages/site-runtime/package.json");
const { chromium } = req("playwright-core");
const out = here + "out/";
fs.mkdirSync(out, { recursive: true });
const log = [];
let failed = 0;
const say = (s) => { log.push(s); console.log(s); };
const check = (ok, s) => { if (!ok) failed++; say(`  ${ok ? "ok  " : "FAIL"} ${s}`); };

const TYPES = { ".html": "text/html", ".js": "text/javascript",
  ".svg": "image/svg+xml" };
function serve() {
  const s = http.createServer((q, r) => {
    const f = q.url === "/" ? "/index.html" : q.url.split("?")[0];
    let body;
    try { body = fs.readFileSync(here + f); } catch {
      r.writeHead(404).end();
      return;
    }
    const ext = f.slice(f.lastIndexOf("."));
    r.writeHead(200, { "content-type": TYPES[ext] ?? "text/plain" });
    r.end(body);
  });
  return new Promise((ok) => s.listen(0, "127.0.0.1", () => ok(s)));
}

const FLAGS = ["--no-sandbox", "--enable-unsafe-webgpu",
  "--enable-features=Vulkan", "--use-vulkan=swiftshader",
  "--use-angle=vulkan", "--enable-unsafe-swiftshader",
  "--ignore-gpu-blocklist"];
const exe = ["/opt/pw-browsers/chromium", "/opt/pw-browsers/chromium_headless_shell"]
  .map((d) => fs.existsSync(d) ? d : null).filter(Boolean);

// Decode a PNG in a page: returns RGBA bytes as base64 plus the size.
async function decode(pg, buf) {
  return pg.evaluate(async (b64) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let s = "";
    for (let i = 0; i < d.length; i += 8192) {
      s += String.fromCharCode(...d.subarray(i, i + 8192));
    }
    return { w: c.width, h: c.height, b64: btoa(s) };
  }, buf.toString("base64"));
}
const bytes = (d) => Buffer.from(d.b64, "base64");

function stats(px) {
  let lit = 0, n = px.length / 4, lo = 255, hi = 0;
  for (let i = 0; i < px.length; i += 4) {
    const v = (px[i] + px[i + 1] + px[i + 2]) / 3;
    if (v > 20) lit++;
    lo = Math.min(lo, v); hi = Math.max(hi, v);
  }
  return { lit: lit / n, range: hi - lo };
}
function diff(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i += 4) {
    s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]);
  }
  return s / (a.length / 4) / 2;
}
export { serve, decode, bytes, stats, diff, check, say, log, out, here, root,
  chromium, FLAGS, exe };
export const fails = () => failed;
