// Study shots of a reference page (technique only): node ref-shots.mjs url out
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const [tag, w, h, mobile] of [['d', 1440, 900, false],
  ['m', 375, 812, true]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h },
    isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 })
    .catch((e) => console.log('goto', e.message.slice(0, 80)));
  await page.waitForTimeout(4000);
  const total = await page.evaluate(() => document.body.scrollHeight);
  console.log(tag, 'height', total);
  for (let i = 0; i < 6; i += 1) {
    await page.evaluate((y) => window.scrollTo(0, y), i * h * 1.2);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}/${tag}-${i}.jpg`, type: 'jpeg',
      quality: 70 });
  }
  await ctx.close();
}
await browser.close();
