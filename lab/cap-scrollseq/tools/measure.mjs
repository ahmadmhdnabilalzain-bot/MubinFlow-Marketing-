// Weight, decode, seek and smoothness numbers: node tools/measure.mjs
// Writes shots/measure.json and prints a table. Headless, software
// rendering: compare rows with each other, not with real devices.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const dirBytes = (d, ext) => fs.readdirSync(d).filter((f) => f.endsWith(ext))
  .reduce((a, f) => a + fs.statSync(`${d}/${f}`).size, 0);

export function weights() {
  const out = {};
  for (const s of ['desk-l', 'desk-s', 'phone']) {
    for (const e of ['avif', 'webp']) out[`${s}.${e}`] = dirBytes(
      `public/seq/${s}`, e);
  }
  for (const f of fs.readdirSync('public/seq/film')) {
    out[f] = fs.statSync(`public/seq/film/${f}`).size;
  }
  return out;
}

// Runs inside the page: scroll at `v` px/s for `ms`, sample every rAF.
const SWEEP = ({ v, ms, dir, kind }) => new Promise((done) => {
  const max = document.documentElement.scrollHeight - innerHeight;
  const start = dir > 0 ? 0 : max;
  scrollTo(0, start);
  const rows = [];
  const t0 = performance.now();
  const tick = (now) => {
    const dt = (now - t0) / 1000;
    const y = Math.min(max, Math.max(0, start + dir * v * dt));
    scrollTo(0, y);
    const s = kind === 'video' ? window.__video : window.__seq;
    const painted = kind === 'video'
      ? Math.round(document.getElementById('v').currentTime * 30)
      : s.painted;
    if (s) rows.push(Math.abs(painted - s.frame));
    if (now - t0 < ms) requestAnimationFrame(tick); else done(rows);
  };
  requestAnimationFrame(tick);
});

const stat = (rows) => {
  const a = [...rows].sort((x, y) => x - y);
  const q = (k) => a[Math.min(a.length - 1, Math.floor(k * a.length))];
  return { n: a.length, exact: +(a.filter((x) => x <= 1).length / a.length)
    .toFixed(3), p50: q(0.5), p95: q(0.95), max: a[a.length - 1] };
};

// cold: every frame request is delayed 60 ms and the sweep starts at once.
async function sweep(browser, url, kind, v, dir, cold = false) {
  const page = await browser.newPage(
    { viewport: { width: 1440, height: 900 } });
  if (cold) {
    await page.route('**/seq/**', async (route) => {
      await new Promise((r) => setTimeout(r, 60));
      await route.continue();
    });
  }
  await page.goto(`${BASE}/${url}`);
  if (!cold) {
    await page.waitForFunction('window.__ready === true', null,
      { timeout: 60000 });
    await page.waitForTimeout(500);
  } else await page.waitForFunction('window.__seq || window.__video');
  const rows = await page.evaluate(SWEEP, { v, ms: 2600, dir, kind });
  const extra = kind === 'video'
    ? { seekMedian: await page.evaluate(() => {
      const s = [...window.__video.stats.seeks].sort((a, b) => a - b);
      return s[Math.floor(s.length / 2)];
    }) } : {};
  const med = kind === 'frames' ? await page.evaluate(() => {
    const d = [...window.__seq.decodeMs].sort((a, b) => a - b);
    return { decodeMedian: d[Math.floor(d.length / 2)] };
  }) : {};
  await page.close();
  return { url, v, dir, cold, ...stat(rows), ...extra, ...med };
}

const CASES = [
  ['01-frames.html?set=desk-l&fmt=avif', 'frames'],
  ['01-frames.html?set=desk-l&fmt=webp', 'frames'],
  ['01-frames.html?set=desk-s&fmt=avif', 'frames'],
  ['02-video.html?clip=intra&type=webm', 'video'],
  ['02-video.html?clip=gop&type=webm', 'video'],
];

if (process.argv[1].endsWith('measure.mjs')) {
  const browser = await chromium.launch();
  const result = { weights: weights(), sweeps: [] };
  for (const [url, kind] of CASES) {
    for (const [v, dir, cold] of [[1500, 1], [1500, -1], [6000, 1],
      [1500, 1, true]]) {
      const r = await sweep(browser, url, kind, v, dir, cold);
      result.sweeps.push(r);
      console.log(JSON.stringify(r));
    }
  }
  fs.writeFileSync('shots/measure.json', JSON.stringify(result, null, 1));
  await browser.close();
}
