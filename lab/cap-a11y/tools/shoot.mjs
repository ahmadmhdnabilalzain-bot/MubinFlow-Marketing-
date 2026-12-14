// Stills for every scenario at 1440 and 375: node tools/shoot.mjs [names]
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { LAUNCH, SCENARIOS, SIZES, open, scrollThrough }
  from './scenarios.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4712';
const only = process.argv.slice(2);
const names = Object.keys(SCENARIOS).filter(
  (n) => !only.length || only.includes(n));
fs.mkdirSync('shots', { recursive: true });
const browser = await chromium.launch({ args: LAUNCH });
for (const name of names) {
  for (const size of Object.keys(SIZES)) {
    const { ctx, page } = await open(browser, BASE, name, size);
    await page.waitForTimeout(name === 'full' || name === 'dark' ? 4500
      : 900);
    await page.screenshot({ path: `shots/${name}-${size}-top.jpg`,
      type: 'jpeg', quality: 82 });
    await scrollThrough(page);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `shots/${name}-${size}-full.jpg`,
      type: 'jpeg', quality: 70, fullPage: true });
    console.log('shot', name, size);
    await ctx.close();
  }
}
await browser.close();
