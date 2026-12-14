// Scroll the whole page and fail on any blank stage or empty panel set.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4701';
const b = await chromium.launch({ args: ['--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let bad = 0;
for (const [w, h, tier] of [[1440, 900, 'high'], [375, 812, 'low']]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(`${BASE}/07-scroll.html?tier=${tier}`);
  await p.waitForFunction('window.__ready === true', null,
    { timeout: 90000 });
  const max = await p.evaluate(() => __lenis.limit);
  for (let i = 0; i <= 40; i++) {
    await p.evaluate((y) => __lenis.scrollTo(y, { immediate: true }),
      (max * i) / 40);
    await p.waitForTimeout(250);
    const r = await p.evaluate(() => ({ ...window.__probe,
      op: [...document.querySelectorAll('.panel')]
        .map((e) => +e.style.opacity) }));
    const sum = r.op.reduce((a, c) => a + c, 0);
    if (sum < 0.99) { bad++; console.log(w, 'BLANK at', i, r.p, sum); }
  }
  console.log(w, 'checked 41 positions');
  await p.close();
}
await b.close();
process.exit(bad ? 1 : 0);
