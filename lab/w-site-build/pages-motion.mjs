// Proves a product page's scene motion on a built site: the screen is
// turned as it enters and flat once read; with reduced motion it never
// moves. usage: node lab/w-site-build/pages-motion.mjs <build> [key]
import { chromium } from 'playwright';
import { serve } from '../../tools/lib/site-qa-serve.mjs';

const [build, key = 'insurance-brokers'] = process.argv.slice(2);
const site = await serve(build);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
for (const reducedMotion of ['no-preference', 'reduce']) {
  const page = await browser.newPage({ reducedMotion,
    viewport: { width: 1440, height: 900 } });
  await page.goto(`${site.origin}/en/${key}.html`);
  const shot = page.locator('.pp-shot').first();
  const seen = [];
  for (const above of [880, 500, 80]) {
    await shot.evaluate((e, px) => scrollBy(0,
      e.parentElement.getBoundingClientRect().top - px), above);
    await page.waitForTimeout(200);
    seen.push(await shot.evaluate((e) => getComputedStyle(e).transform
      .split(',').slice(0, 3).join()));
  }
  console.log(reducedMotion, seen.join(' | '));
  await page.close();
}
await browser.close();
await site.close();
