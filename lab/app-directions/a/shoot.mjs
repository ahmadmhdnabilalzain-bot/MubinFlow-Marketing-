// Usage: node shoot.mjs [page ...]  (needs playwright; run from this dir)
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
let pw;
try { pw = await import('playwright'); } catch {
  const g = execSync('npm root -g').toString().trim();
  pw = await import(`${g}/playwright/index.mjs`);
}
const { chromium } = pw.default ?? pw;
const here = path.dirname(fileURLToPath(import.meta.url));
const SCREENS = {
  'signin': 'signin.html',
  'signin-code': 'signin.html?step=code',
  'home': 'home.html',
  'concepts': 'concepts.html',
  'job': 'job.html',
  'messages': 'messages.html',
  'concepts-locked': 'concepts.html?lock=1',
  'job-approved': 'job.html?demo=approved',
};
const DEVICES = {
  phone: { viewport: { width: 390, height: 844 }, isMobile: true,
    hasTouch: true },
  desktop: { viewport: { width: 1440, height: 900 } },
};
const want = process.argv.slice(2);
const browser = await chromium.launch();
for (const [name, file] of Object.entries(SCREENS)) {
  if (want.length && !want.includes(name)) continue;
  for (const [dev, opt] of Object.entries(DEVICES)) {
    for (const lang of ['en', 'ar']) {
      const ctx = await browser.newContext({ ...opt, deviceScaleFactor: 2 });
      const page = await ctx.newPage();
      const sep = file.includes('?') ? '&' : '?';
      await page.goto(`file://${here}/${file}${sep}lang=${lang}`);
      await page.waitForTimeout(2200);
      const out = `${here}/shots/${name}-${dev}-${lang}`;
      await page.screenshot({ path: `${out}.png` });
      await page.addStyleTag({ content:
        '.top,.tabbar{position:static!important}' });
      if (['home', 'job', 'concepts', 'messages'].includes(name))
        await page.screenshot({ path: `${out}-full.png`, fullPage: true });
      await ctx.close();
    }
  }
}
await browser.close();
