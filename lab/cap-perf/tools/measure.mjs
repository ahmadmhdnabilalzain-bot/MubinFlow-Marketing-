// Field-style lab measurement: phone viewport, CPU 4x, Slow-4G network.
// node tools/measure.mjs <page> [runs]   (server on 4712: tools/serve.mjs)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4712';
const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'];
const SLOW4G = { offline: false, latency: 150,
  downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 };

const PROBE = `
window.__m = { cls: 0, lcp: 0, tasks: [], fcp: 0 };
new PerformanceObserver((l) => { for (const e of l.getEntries())
  if (!e.hadRecentInput) __m.cls += e.value; })
  .observe({ type: 'layout-shift', buffered: true });
new PerformanceObserver((l) => { for (const e of l.getEntries())
  { __m.lcp = e.startTime; (__m.l ||= []).push([Math.round(e.startTime), e.size, e.url.slice(-20), e.element?.tagName]); } })
  .observe({ type: 'largest-contentful-paint', buffered: true });
new PerformanceObserver((l) => { for (const e of l.getEntries())
  if (e.name === 'first-contentful-paint') __m.fcp = e.startTime; })
  .observe({ type: 'paint', buffered: true });
new PerformanceObserver((l) => { for (const e of l.getEntries())
  __m.tasks.push([e.startTime, e.duration]); })
  .observe({ type: 'longtask', buffered: true });`;

async function once(b, path) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2.625, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', SLOW4G);
  let bytes = 0;
  cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; });
  await page.addInitScript(PROBE);
  const t0 = Date.now();
  if (process.env.TASKS) page.on('close', () => {});
  await page.goto(`${BASE}${path}`, { waitUntil: 'commit' });
  await page.waitForFunction('window.__ready === true',
    null, { timeout: 180000, polling: 100 });
  const ready = Date.now() - t0;
  await page.waitForTimeout(3000);   // let late shifts and tasks land
  const m = await page.evaluate('window.__m');
  m.sceneAt = await page.evaluate("performance.getEntriesByName('scene-ready')[0]?.startTime ?? 0");
  if (process.env.TASKS) console.log(JSON.stringify(m.tasks.map(([s, d]) => [Math.round(s), Math.round(d)])), 'lcp', JSON.stringify(m.l));
  await ctx.close();
  // TBT of the load phase: FCP up to the first live frame. Frames after
  // that are software-GL cost and say nothing about a real GPU.
  const end = m.sceneAt || Infinity;
  const tbt = m.tasks.filter(([s]) => s >= m.fcp && s < end)
    .reduce((a, [, d]) => a + Math.max(0, d - 50), 0);
  return { lcp: m.lcp, cls: m.cls, tbt, fcp: m.fcp,
    scene: m.sceneAt, kb: bytes / 1024 };
}

const med = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
const [path, runs = 3] = process.argv.slice(2);
const b = await chromium.launch({ args: ARGS });
const rows = [];
for (let i = 0; i < +runs; i += 1) rows.push(await once(b, path));
await b.close();
const out = {};
for (const k of Object.keys(rows[0])) out[k] = +med(rows.map((r) => r[k])).toFixed(3);
console.log(path, JSON.stringify(out));
