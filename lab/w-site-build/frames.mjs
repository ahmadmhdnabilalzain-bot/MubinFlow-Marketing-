// The scroll through the home page's scenes as numbered frames (1440x900,
// motion on). usage: node lab/w-site-build/frames.mjs <build> <folder>
import { chromium } from 'playwright';
import { serve } from '../../tools/lib/site-qa-serve.mjs';

const [build, dir] = process.argv.slice(2);
const site = await serve(build);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(`${site.origin}/en/`, { waitUntil: 'networkidle' });
const [from, to] = await page.evaluate(() => {
  const top = (s) => document.querySelector(s).getBoundingClientRect().top;
  return [top('.sc') - innerHeight / 2, top('.st-end')];
});
const COUNT = 14;
for (let i = 0; i < COUNT; i += 1) {
  await page.evaluate((y) => scrollTo(0, y),
    from + (to - from) * i / (COUNT - 1));
  await page.waitForTimeout(250);
  await page.screenshot({ type: 'jpeg', quality: 70,
    path: `${dir}/frame-${String(i + 1).padStart(2, '0')}.jpg` });
}
await browser.close();
await site.close();
