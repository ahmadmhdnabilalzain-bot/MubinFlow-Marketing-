// Real-GPU frame times during a scripted scroll through the hero.
// BASE=http://127.0.0.1:4712 node tools/gpu-frames.mjs <outdir>
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = (() => { const r = createRequire(import.meta.url);
  try { return r('playwright'); } catch { return r('playwright-core'); } })();
const BASE = process.env.BASE || 'http://127.0.0.1:4712';
const out = process.argv[2] || 'out';
mkdirSync(out, { recursive: true });
const ARGS = (process.env.GPU_ARGS || '--use-gl=angle --use-angle=vulkan '
  + '--enable-gpu --ignore-gpu-blocklist').split(/\s+/);
// Frame times are only honest on a visible tab, at the shipped ratio cap
// of 2, and REDUCED=1 measures the reduced-motion path instead.
const dpr = Number(process.env.DPR) || 2;
const reducedMotion = process.env.REDUCED ? 'reduce' : 'no-preference';
const q = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];

async function run(b, path, vp) {
  const p = await b.newPage({ viewport: vp,
    deviceScaleFactor: Math.min(dpr, 2), reducedMotion });
  await p.goto(`${BASE}${path}`);
  await p.waitForFunction('window.__ready === true', null,
    { timeout: 180000 });
  await p.waitForTimeout(1500);
  const r = await p.evaluate(async () => {
    if (document.hidden) throw new Error('tab hidden: frames throttled');
    const dts = []; let last = performance.now();
    const span = document.body.scrollHeight - innerHeight;
    const t0 = last;
    await new Promise((done) => {
      const tick = (now) => {
        dts.push(now - last); last = now;
        scrollTo(0, Math.min(span, ((now - t0) / 8000) * 1400));
        if (now - t0 < 8000) requestAnimationFrame(tick); else done();
      };
      requestAnimationFrame(tick);
    });
    const gl = document.createElement('canvas').getContext('webgl2');
    const e = gl.getExtension('WEBGL_debug_renderer_info');
    return { dts, gpu: e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '' };
  });
  const s = r.dts.slice(5).sort((x, y) => x - y);
  const dpr = await p.evaluate('window.__perf?.handle?.dpr ?? null');
  await p.close();
  return { path, vp, gpu: r.gpu, frames: s.length, dpr,
    p50: +q(s, 0.5).toFixed(2), p95: +q(s, 0.95).toFixed(2),
    p99: +q(s, 0.99).toFixed(2), over20ms: s.filter((x) => x > 20).length };
}

const b = await chromium.launch({ args: ARGS,
  executablePath: process.env.CHROME_PATH || undefined });
const res = [];
for (const path of ['/before.html?tier=high', '/after.html?tier=high']) {
  res.push(await run(b, path, { width: 1440, height: 900 }));
  res.push(await run(b, path, { width: 390, height: 844 }));
}
await b.close();
writeFileSync(`${out}/frames.json`, JSON.stringify(res, null, 1));
console.log(JSON.stringify(res, null, 1));
