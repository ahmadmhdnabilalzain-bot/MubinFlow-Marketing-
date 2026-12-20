// node shoot.mjs [--theme light] [--full] [--dev phone|desktop] [name ...]
// Needs playwright. Writes shots/<name>-<device>-<lang>.png
// (light theme: shots/light/).
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
let pw;
try { pw = await import('playwright'); } catch {
  const g = execSync('npm root -g').toString().trim();
  pw = await import(`${g}/playwright/index.mjs`);
}
const { chromium } = pw.default ?? pw;
const here = path.dirname(fileURLToPath(import.meta.url));
export const SCREENS = {
  'signin': 'signin.html',
  'signin-code': 'signin.html?step=code',
  'home': 'home.html',
  'chat': 'messages.html',
  'concepts': 'concepts.html',
  'payment': 'payment.html',
  'progress': 'progress.html',
  'approvals': 'approvals.html',
  'job': 'job.html',
  'delivery': 'delivery.html',
  'support': 'support.html',
  'home-loading': 'home.html?state=loading',
  'home-offline': 'home.html?state=offline',
  'chat-offline': 'messages.html?state=offline',
  'concepts-chosen': 'concepts.html?state=chosen',
  'payment-confirmed': 'payment.html?state=ok',
  'payment-declined': 'payment.html?state=dec',
  'job-approved': 'job.html?state=approved',
  'delivery-downloading': 'delivery.html?state=downloading',
  'support-sent': 'support.html?state=sent',
};
const DEVICES = {
  phone: { viewport: { width: 390, height: 844 }, isMobile: true,
    hasTouch: true },
  desktop: { viewport: { width: 1440, height: 900 } },
};
const a = process.argv.slice(2);
const flag = (n) => { const i = a.indexOf(n); return i < 0 ? null :
  (a.splice(i, 1), n === '--full' ? true : a.splice(i, 1)[0]); };
const theme = flag('--theme') || 'dark';
const full = flag('--full');
const only = flag('--dev');
const lang1 = flag('--lang');
const want = a.filter((x) => !x.startsWith('--'));
const outDir = path.join(here, 'shots', theme === 'light' ? 'light' : '');
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
for (const [name, file] of Object.entries(SCREENS)) {
  if (want.length && !want.includes(name)) continue;
  for (const [dev, opt] of Object.entries(DEVICES)) {
    if (only && only !== dev) continue;
    for (const lang of ['en', 'ar']) {
      if (lang1 && lang1 !== lang) continue;
      const ctx = await browser.newContext({ ...opt, deviceScaleFactor: 2 });
      const page = await ctx.newPage();
      const sep = file.includes('?') ? '&' : '?';
      await page.goto(`file://${here}/${file}${sep}lang=${lang}` +
        `&theme=${theme}`);
      await page.waitForTimeout(900);
      const out = path.join(outDir, `${name}-${dev}-${lang}`);
      await page.screenshot({ path: `${out}.png` });
      if (full) {
        await page.addStyleTag({ content:
          '.top,.tabbar,.bar{position:static!important}' });
        await page.screenshot({ path: `${out}-full.png`, fullPage: true });
      }
      await ctx.close();
    }
  }
}
await browser.close();
