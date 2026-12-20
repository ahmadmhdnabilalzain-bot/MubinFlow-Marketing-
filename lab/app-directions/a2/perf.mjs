// node perf.mjs [port]  -> perf/summary.json (+ perf/trace.json.gz)
// Phone emulation, 4x CPU throttle, Chrome performance trace, rAF timing.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
let pw;
try { pw = await import('playwright'); } catch {
  const g = execSync('npm root -g').toString().trim();
  pw = await import(`${g}/playwright/index.mjs`);
}
const { chromium } = pw.default ?? pw;
const port = process.argv[2] || 8099;
const GL = ['--use-gl=angle', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ args: GL });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 },
  isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
const rate = +(process.env.RATE || 4);
await cdp.send('Emulation.setCPUThrottlingRate', { rate });
await page.goto(`http://localhost:${port}/index.html#/home`);
await page.waitForTimeout(1500);
await browser.startTracing(page, { categories: [
  'devtools.timeline', 'disabled-by-default-devtools.timeline', 'gpu',
  'blink.user_timing'] });
await page.evaluate(() => { window.__d = []; let p = performance.now();
  const f = (t) => { window.__d.push(t - p); p = t; requestAnimationFrame(f); };
  requestAnimationFrame(f); });
const hop = ['#/concepts', '#/payment', '#/progress', '#/approvals',
  '#/delivery', '#/home'];
for (const h of hop) {
  await page.evaluate((x) => { location.hash = x; }, h);
  await page.waitForTimeout(1500);
}
const d = await page.evaluate(() => window.__d.slice(5));
const buf = await browser.stopTracing();
await browser.close();
d.sort((a, b) => a - b);
const q = (p) => d[Math.min(d.length - 1, Math.floor(d.length * p))];
const sum = { throttle: `${process.env.RATE || 4}x CPU, 390x844, software GL`,
  frames: d.length, median_ms: +q(.5).toFixed(1), p95_ms: +q(.95).toFixed(1),
  p99_ms: +q(.99).toFixed(1), worst_ms: +d[d.length - 1].toFixed(1),
  over_16_7: d.filter((x) => x > 17.5).length,
  fps_median: +(1000 / q(.5)).toFixed(1),
  note: 'Headless software GL, not a phone GPU: indicative only.' };
fs.mkdirSync(path.join(here, 'perf'), { recursive: true });
fs.writeFileSync(path.join(here, 'perf/summary.json'),
  JSON.stringify(sum, null, 2));
fs.writeFileSync(path.join(here, 'perf/trace.json.gz'), zlib.gzipSync(buf));
console.log(sum);
