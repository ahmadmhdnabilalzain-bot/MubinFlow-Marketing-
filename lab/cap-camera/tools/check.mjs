// node tools/check.mjs: assert the portrait void rule and scroll safety.
// Fails (exit 1) if any chapter at any phone size leaves a void over a
// third of the viewport, or if the copy ever blanks while scrolling.
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const PHONES = [[320, 640], [375, 812], [414, 896], [768, 1024]];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let bad = 0;
const fail = (msg) => { bad += 1; console.log('FAIL', msg); };

for (const [w, h] of PHONES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h },
    deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage();
  await pg.goto(`${BASE}/03-portrait.html?tier=low&still=0`);
  await pg.waitForFunction('window.__ready === true', null,
    { timeout: 90000 });
  const rep = JSON.parse(await pg.evaluate(
    () => document.body.dataset.frame));
  for (const r of rep) {
    const worst = Math.max(r.top, r.bottom).toFixed(2);
    console.log(`${w}x${h}`, r.chapter.padEnd(9), 'top', r.top,
      'bottom', r.bottom, r.ok ? 'ok' : 'FAIL');
    if (!r.ok) fail(`${w}x${h} ${r.chapter} void ${worst}`);
  }
  await ctx.close();
}

// Scroll sweep at 375: the copy weights must never all drop away.
const ctx = await browser.newContext({ viewport: { width: 375, height: 812 },
  isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
await pg.goto(`${BASE}/01-path.html?tier=low`);
await pg.waitForFunction('window.__ready === true', null,
  { timeout: 90000 });
let last = -1;
for (let i = 0; i <= 40; i++) {
  await pg.evaluate((p) => window.__lenis.scrollTo(
    window.__lenis.limit * p, { immediate: true }), i / 40);
  await pg.waitForTimeout(160);
  const o = await pg.evaluate(() => ({
    sum: [...document.querySelectorAll('.panel')]
      .reduce((a, e) => a + +e.style.opacity, 0),
    t: window.__probe.t }));
  if (o.sum < 0.99) fail(`blank copy at ${i}/40 (sum ${o.sum})`);
  if (o.t + 1e-3 < last) fail(`path ran backwards at ${i}/40`);
  last = o.t;
}
console.log(bad ? `${bad} failure(s)` : 'all checks pass');
await browser.close();
process.exit(bad ? 1 : 0);
