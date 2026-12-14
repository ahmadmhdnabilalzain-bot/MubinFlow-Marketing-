// Proves the lifecycle claims in a real browser. Writes
// shots/behaviour.json. node tools/behaviour.mjs  (dev server 4711)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const b = await chromium.launch({ args: ['--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const out = {};

async function open(w, h, qs = 'tier=high') {
  const p = await b.newPage({ viewport: { width: w, height: h },
    deviceScaleFactor: 2 });
  await p.goto(`${BASE}/after.html?${qs}`);
  await p.waitForFunction('window.__ready === true', null,
    { timeout: 120000 });
  return p;
}
const frames = (p) => p.evaluate('__perf.handle.loop.stats.frames');
const info = (p) => p.evaluate(`(() => { const h = __perf.handle;
  if (!h) return null; const i = h.renderer.info.memory;
  return { geo: i.geometries, tex: i.textures,
    lost: h.renderer.getContext().isContextLost() }; })()`);

// 1. Pause offscreen and on hidden tab.
{
  const p = await open(800, 500);
  const f0 = await frames(p); await p.waitForTimeout(1500);
  const f1 = await frames(p);
  await p.evaluate("document.getElementById('main').style.height = '4000px'");
  await p.evaluate('scrollTo(0, 3500)'); await p.waitForTimeout(600);
  const g0 = await frames(p); await p.waitForTimeout(1500);
  const g1 = await frames(p);
  await p.evaluate('scrollTo(0, 0)'); await p.waitForTimeout(1500);
  const r1 = await frames(p);
  await p.evaluate(`Object.defineProperty(document, 'hidden',
    { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'))`);
  await p.waitForTimeout(600);
  const h0 = await frames(p); await p.waitForTimeout(1500);
  const h1 = await frames(p);
  out.pause = { visible: f1 - f0, offscreen: g1 - g0, resumed: r1 - g1,
    hiddenTab: h1 - h0 };
  await p.close();
}
// 2. Disposal on route change, 4 cycles.
{
  const p = await open(800, 500);
  out.dispose = [];
  for (let i = 0; i < 4; i += 1) {
    const live = await info(p);
    await p.evaluate("location.hash = '#/about'");
    await p.waitForTimeout(500);
    const freed = await p.evaluate(`(() => { const r = __perf.lastInfo;
      return r; })()`).catch(() => null);
    const canvases = await p.evaluate(
      'document.querySelectorAll("canvas").length');
    const gone = await p.evaluate('__perf.handle === null');
    await p.evaluate("location.hash = '#/'");
    await p.waitForFunction('__perf.handle && window.__ready', null,
      { timeout: 120000 });
    await p.waitForTimeout(800);
    out.dispose.push({ live, freed, canvasesAfterUnmount: canvases,
      handleNull: gone });
  }
  await p.close();
}
// 3. Adaptive DPR: small canvas, fake GPU cost on then off.
{
  const p = await open(240, 180, 'tier=low');
  const dpr = () => p.evaluate('__perf.handle.dpr');
  out.dpr = { start: await dpr(),
    frameMs: await p.evaluate(`new Promise((r) => {
      let n = 0; const t = performance.now();
      const f = () => (++n < 20 ? requestAnimationFrame(f)
        : r((performance.now() - t) / 20));
      f(); })`) };
  await p.evaluate('globalThis.__fakeLoad = 40');
  await p.waitForTimeout(15000);
  out.dpr.afterSlow = await dpr();
  await p.evaluate('globalThis.__fakeLoad = 0');
  await p.waitForTimeout(40000);
  out.dpr.afterRecover = await dpr();
  out.dpr.trace = await p.evaluate('__perf.handle.budget.trace');
  await p.close();
}
await b.close();
writeFileSync('shots/behaviour.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify(out));
