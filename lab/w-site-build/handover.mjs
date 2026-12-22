// Measures the continuity of the first product screen: its box in the
// opening (at rest) against the scene's card as it takes over, and the
// size it grows to.
// usage: node lab/w-site-build/handover.mjs <build> <folder>
import { chromium } from 'playwright';
import { serve } from '../../tools/lib/site-qa-serve.mjs';

const [build, dir] = process.argv.slice(2);
const site = await serve(build);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const box = (sel) => {
  const r = document.querySelector(sel).getBoundingClientRect();
  return [r.x, r.y, r.width, r.height].map(Math.round);
};
for (const lang of ['en', 'ar']) {
  for (const [w, h] of [[1024, 768], [1440, 900], [1920, 1080]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto(`${site.origin}/${lang}/`, { waitUntil: 'networkidle' });
    const open = await page.evaluate(box, '.st-a .st-card:last-child');
    await page.evaluate(() => scrollTo({ top: 3, behavior: 'instant' }));
    await page.waitForTimeout(300);
    const taken = await page.evaluate(box, '.sc-a .st-card:first-child');
    // the page has moved 3px: the card follows its own path from there
    const off = Math.max(...open.map((v, i) => Math.abs(v - taken[i])));
    await page.evaluate(() => scrollTo({ behavior: 'instant',
      top: document.querySelector('.sc-a').offsetTop + 200 }));
    await page.waitForTimeout(300);
    const done = await page.evaluate(box, '.sc-a .st-card:first-child');
    console.log(JSON.stringify({ lang, w, h, open, taken, off, done,
      share: [done[2] / w, done[3] / h].map((n) => n.toFixed(2)) }));
    await page.close();
  }
}
await browser.close();
await site.close();
