// Free local proof of unit parity-scroll-block (T17b): the four scroll
// blocks built through the order's own assemble() and opened in headless
// Chromium at 390 and 1440 px, each scrolled in steps. Numbers only;
// nothing is judged.  node --import tsx tools/live/parity-scroll-block.mjs
import path from 'node:path';
import { createRequire } from 'node:module';
import { build, HKIDS, KIDS, serve, WORDS } from './parity-scroll/kit.mjs';

const req = createRequire(path.resolve('packages/site-runtime/package.json'));
const { chromium } = req('playwright-core');
const { findChromium } = await import(
  '../../packages/site-look/src/chromium.ts');
const browser = await chromium.launch({ executablePath: await findChromium() });
const CASES = [['scroll-pin', { steps: true, length: 3 }, KIDS],
  ['scroll-hscroll', {}, HKIDS], ['clip-reveal', { kind: 'up' }, KIDS],
  ['marquee', {}, WORDS]];
const PROBE = () => {
  const h = document.querySelector('#blk'), r = h.getBoundingClientRect();
  const inner = h.firstElementChild, ir = inner.getBoundingClientRect();
  return { y: Math.round(scrollY), hostTop: Math.round(r.top),
    hostHeight: Math.round(r.height), innerTop: Math.round(ir.top),
    pin: h.style.getPropertyValue('--pin') || null,
    transform: inner.firstElementChild?.style.transform || null,
    clipped: [...h.children].filter((k) => k.style.clipPath).length,
    animations: document.getAnimations().length,
    overflowX: document.documentElement.scrollWidth
      > document.documentElement.clientWidth };
};
for (const [id, props, kids] of CASES) {
  const b = await build(id, props, kids);
  console.log(`assembled ${id}: ok=${b.r.ok} declared=${b.r.declared} `
    + `runtime gzip=${b.r.runtime?.gzip}`);
  if (!b.r.ok) { console.log(JSON.stringify(b.r.faults)); process.exit(1); }
  const srv = await serve(b.dir, b.r.html);
  for (const [w, o] of [[390, { hasTouch: true, isMobile: true }],
    [1440, {}]]) {
    const ctx = await browser.newContext({ viewport: { width: w,
      height: 800 }, ...o });
    const pg = await ctx.newPage(); const errs = [];
    pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    pg.on('pageerror', (e) => errs.push(String(e)));
    await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
    await pg.waitForFunction('window.__mf && window.__mf.done');
    const top = await pg.evaluate(() => document.querySelector('#blk')
      .getBoundingClientRect().top + scrollY);
    const rows = [];
    for (const dy of [-300, 0, 300, 700, 1100]) {
      await pg.evaluate((y) => scrollTo(0, y), Math.max(0, top + dy));
      await pg.waitForTimeout(220);
      rows.push(await pg.evaluate(PROBE));
    }
    console.log(`${w}px ${id}: consoleErrors=${errs.length}`);
    for (const r of rows) {
      console.log(`  scrollY=${r.y} mountTop=${r.hostTop} `
        + `mountHeight=${r.hostHeight} firstChildBoxTop=${r.innerTop} `
        + `pin=${r.pin === null ? '-' : Number(r.pin).toFixed(2)} `
        + `track=${r.transform ?? '-'} clipped=${r.clipped} `
        + `animations=${r.animations} sidewaysOverflow=${r.overflowX}`);
    }
    await ctx.close();
  }
  srv.close();
}
await browser.close();
