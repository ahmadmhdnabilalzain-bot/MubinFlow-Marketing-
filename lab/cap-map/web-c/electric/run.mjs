// Proof run (4kg). From the repository root:
//   node lab/cap-map/web-c/electric/run.mjs
// Builds the page, drives it in Chromium at 1440 and 375 wide plus
// reduced motion, saves frames and writes run.json for the report.
import { createServer } from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const here = path.dirname(new URL(import.meta.url).pathname);
const req = createRequire(path.resolve("packages/site-runtime/package.json"));
const { chromium } = req("playwright-core");
const { build } = req("esbuild");
await build({ entryPoints: [path.join(here, "entry.ts")], bundle: true,
  format: "esm", platform: "browser", outfile: path.join(here, "electric.js"),
  logLevel: "error" });
const html = fs.readFileSync(path.join(here, "index.html"));
const js = fs.readFileSync(path.join(here, "electric.js"));
const server = createServer((q, s) => {
  const isJs = q.url.startsWith("/electric.js");
  s.writeHead(200, { "content-type": isJs ? "text/javascript" : "text/html" })
    .end(isJs ? js : html);
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}`;
let browser;
try { browser = await chromium.launch({ args: ["--no-sandbox"] }); }
catch { browser = await chromium.launch({ args: ["--no-sandbox"],
  executablePath: "/opt/pw-browsers/chromium" }); }
fs.mkdirSync(path.join(here, "frames"), { recursive: true });
const runs = [
  { name: "desktop-1440", w: 1440, h: 900, reduce: false },
  { name: "phone-375", w: 375, h: 812, reduce: false },
  { name: "reduced-1440", w: 1440, h: 900, reduce: true },
];
const out = [];
for (const r of runs) {
  const ctx = await browser.newContext({ viewport: { width: r.w, height: r.h },
    reducedMotion: r.reduce ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(base);
  await page.waitForFunction(() => "__el" in window);
  const probe = await page.evaluate(() => new Promise((done) => {
    const e = window.__el;
    const f0 = e.bolt.frames, t0 = performance.now();
    const iv = setInterval(() => e.bolt.strike(), 10); // ask far too often
    setTimeout(() => { clearInterval(iv);
      const log = e.bolt.strikeLog; let peak = 0;
      for (const t of log) peak = Math.max(peak,
        log.filter((u) => u >= t && u < t + 1000).length);
      done({ tier: e.bolt.tier, ms: Math.round(performance.now() - t0),
        strikes: e.bolt.strikes, peakPerSecond: peak,
        boltFrames: e.bolt.frames - f0, borderFrames: e.border.frames,
        outlineFrames: e.outline.frames });
    }, 6000);
  }));
  const shots = [], accepted = [];
  await page.waitForTimeout(1100); // let the flash guard window clear
  for (let i = 0; i < 3; i++) {
    accepted.push(await page.evaluate(() => window.__el.bolt.strike()));
    await page.waitForTimeout(r.reduce ? 200 : 40 + i * 60);
    const f = `frames/${r.name}-${i + 1}.png`;
    await page.screenshot({ path: path.join(here, f) });
    shots.push(f);
    await page.waitForTimeout(1200);
  }
  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth > innerWidth);
  out.push({ ...r, ...probe, shots, accepted, errors, horizontalScroll: overflow });
  await ctx.close();
}
await browser.close(); server.close();
fs.writeFileSync(path.join(here, "run.json"), JSON.stringify(out, null, 2));
for (const o of out) console.log(JSON.stringify({ name: o.name, tier: o.tier,
  strikes: o.strikes, peak: o.peakPerSecond, frames: o.boltFrames,
  border: o.borderFrames, outline: o.outlineFrames, errors: o.errors.length,
  hscroll: o.horizontalScroll, accepted: o.accepted }));
