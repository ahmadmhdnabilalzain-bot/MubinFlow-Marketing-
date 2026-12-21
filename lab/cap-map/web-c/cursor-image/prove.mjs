// Live proof for capc-cursor-image: builds the lab page from the real
// module, then drives it in Chromium at 1440, 375 (touch) and with
// reduced motion. Run:
//   node --import tsx lab/cap-map/web-c/cursor-image/prove.mjs
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const here = path.dirname(fileURLToPath(import.meta.url));
// esbuild and playwright-core are dependencies of site-runtime
const need = createRequire(path.join(here,
  "../../../../packages/site-runtime/package.json"));
const { build } = need("esbuild");
const { chromium } = need("playwright-core");
const frames = path.join(here, "frames");
fs.mkdirSync(frames, { recursive: true });
const log = [];
const note = (s) => { log.push(s); console.log(s); };

await build({ entryPoints: [path.join(here, "entry.ts")], bundle: true,
  outfile: path.join(here, "bundle.js"), format: "iife", target: "es2022",
  logLevel: "error" });
const types = { ".html": "text/html", ".js": "text/javascript",
  ".png": "image/png" };
const server = http.createServer((q, r) => {
  const f = path.join(here, q.url === "/" ? "index.html"
    : decodeURIComponent(q.url.split("?")[0]));
  if (!f.startsWith(here) || !fs.existsSync(f)) { r.writeHead(404); r.end();
    return; }
  r.writeHead(200, { "content-type": types[path.extname(f)] ?? "text/plain" });
  r.end(fs.readFileSync(f));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });

async function open(ctxOpts) {
  const c = await browser.newContext(ctxOpts);
  const p = await c.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(url);
  await p.waitForSelector("body[data-ready='1']");
  return { c, p, errors };
}
const alive = (p) => p.evaluate(() => [...document.querySelectorAll(
  "#trail img")].filter((i) => Number(getComputedStyle(i).opacity) > 0.05)
  .length);
const made = (p) => p.evaluate(() => document.querySelectorAll(
  "#trail img").length);
const cover = (p) => p.evaluate(() => window.__burn.coverage());
const center = async (p, sel) => {
  await p.locator(sel).scrollIntoViewIfNeeded();
  const b = await p.locator(sel).boundingBox();
  return { x: b.x, y: b.y, w: b.width, h: b.height };
};

// 1. desktop, 1440 wide
{
  const { c, p, errors } = await open({ viewport: { width: 1440,
    height: 900 }, deviceScaleFactor: 1 });
  const t = await center(p, "#trail");
  for (let i = 0; i < 24; i++) {
    await p.mouse.move(t.x + 40 + i * 28, t.y + 80 + Math.sin(i / 3) * 120);
    await p.waitForTimeout(20);
  }
  note(`1440 trail: mode=${await p.evaluate(() => window.__trail.mode)}, `
    + `visible=${await alive(p)}, elements=${await made(p)}`);
  await p.screenshot({ path: path.join(frames, "desktop-trail.png") });
  for (let i = 0; i < 600; i++) {
    await p.mouse.move(t.x + 20 + (i * 7) % (t.w - 40), t.y + 20
      + (i * 13) % (t.h - 40));
  }
  note(`1440 trail after 600 moves: elements=${await made(p)} `
    + `(pool cap 8), slots made=${await p.evaluate(() =>
      window.__trail.made())}`);
  const b = await center(p, "#burn");
  note(`1440 burn before: coverage=${(await cover(p)).toFixed(4)}`);
  await p.screenshot({ path: path.join(frames, "desktop-burn-before.png") });
  await p.mouse.move(b.x + 40, b.y + b.h / 2);
  for (let i = 0; i <= 14; i++) {
    await p.mouse.move(b.x + 40 + i * (b.w - 80) / 14,
      b.y + b.h / 2 + Math.sin(i / 2) * 80);
  }
  await p.waitForTimeout(150);
  note(`1440 burn during: coverage=${(await cover(p)).toFixed(4)}`);
  await p.screenshot({ path: path.join(frames, "desktop-burn.png") });
  await p.mouse.move(5, 5); // leaves the canvas
  await p.waitForTimeout(150);
  note(`1440 burn after leave: coverage=${(await cover(p)).toFixed(4)}`);
  await p.screenshot({ path: path.join(frames, "desktop-burn-cleared.png") });
  note(`1440 page errors: ${errors.length}`);
  await c.close();
}

// 2. phone, 375 wide, touch
{
  const { c, p, errors } = await open({ viewport: { width: 375,
    height: 812 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const t = await center(p, "#trail");
  await p.touchscreen.tap(t.x + t.w / 2, t.y + t.h / 2);
  await p.waitForTimeout(120);
  note(`375 tap trail: mode=${await p.evaluate(() => window.__trail.mode)}, `
    + `visible=${await alive(p)}`);
  await p.screenshot({ path: path.join(frames, "phone-tap-trail.png") });
  const b = await center(p, "#burn");
  await p.touchscreen.tap(b.x + b.w / 2, b.y + b.h / 2);
  await p.waitForTimeout(120);
  note(`375 tap burn: coverage=${(await cover(p)).toFixed(4)}`);
  await p.screenshot({ path: path.join(frames, "phone-tap-burn.png") });
  note(`375 page errors: ${errors.length}`);
  await c.close();
}

// 3. reduced motion
{
  const { c, p, errors } = await open({ viewport: { width: 1440,
    height: 900 }, reducedMotion: "reduce" });
  const t = await center(p, "#trail");
  for (let i = 0; i < 20; i++) {
    await p.mouse.move(t.x + 40 + i * 30, t.y + 100);
  }
  const b = await center(p, "#burn");
  await p.mouse.move(b.x + 60, b.y + 60);
  await p.mouse.move(b.x + b.w - 60, b.y + b.h - 60);
  const same = await p.evaluate(async () => {
    const cv = document.querySelector("#burn canvas");
    const im = new Image(); im.src = "pictures/oud.png";
    await im.decode();
    const o = document.createElement("canvas");
    o.width = cv.width; o.height = cv.height;
    const x = o.getContext("2d"); x.drawImage(im, 0, 0, o.width, o.height);
    const a = x.getImageData(0, 0, o.width, o.height).data;
    const bb = cv.getContext("2d").getImageData(0, 0, o.width,
      o.height).data;
    let d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - bb[i]);
    return d / a.length;
  });
  note(`reduced motion: trail=${await p.evaluate(() =>
    String(window.__trail))}, trail images=${await made(p)}, burn state=${
    await p.evaluate(() => window.__burn.state)}, mean abs diff of canvas `
    + `from the colour picture=${same.toFixed(3)}`);
  await p.screenshot({ path: path.join(frames, "reduced-motion.png") });
  note(`reduced page errors: ${errors.length}`);
  await c.close();
}
await browser.close();
server.close();
fs.writeFileSync(path.join(here, "run.txt"), log.join("\n") + "\n");
