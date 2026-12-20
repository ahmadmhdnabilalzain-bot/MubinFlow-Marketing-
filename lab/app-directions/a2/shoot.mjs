// node shoot.mjs [--port 8099] [--lang en|ar] [--dev phone|desktop] [name..]
// Needs the server running (node serve.mjs) and playwright.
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
export const SHOTS = {
  signin: 'signin', 'signin-code': 'signin&step=code', home: 'home',
  chat: 'chat', concepts: 'concepts', payment: 'payment',
  progress: 'progress', approvals: 'approvals', delivery: 'delivery',
  support: 'support',
};
export const GL = ['--use-gl=angle', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const a = process.argv.slice(2);
const take = (n) => { const i = a.indexOf(n);
  return i < 0 ? null : a.splice(i, 2)[1]; };
const port = take('--port') || 8099, only = take('--dev'),
  lang1 = take('--lang'), extra = take('--extra') || '';
const want = a.filter((x) => !x.startsWith('--'));
const DEV = { phone: { viewport: { width: 390, height: 844 },
  isMobile: true, hasTouch: true },
desktop: { viewport: { width: 1440, height: 900 } } };
fs.mkdirSync(path.join(here, 'shots'), { recursive: true });
const browser = await chromium.launch({ args: GL });
for (const [name, route] of Object.entries(SHOTS)) {
  if (want.length && !want.includes(name)) continue;
  for (const [dev, opt] of Object.entries(DEV)) {
    if (only && only !== dev) continue;
    for (const lang of ['en', 'ar']) {
      if (lang1 && lang1 !== lang) continue;
      const ctx = await browser.newContext({ ...opt, deviceScaleFactor: 2 });
      const page = await ctx.newPage();
      const [r, ...rest] = route.split('&');
      await page.goto(`http://localhost:${port}/?lang=${lang}`
        + `${rest.length ? '&' + rest.join('&') : ''}${extra}#/${r}`);
      await page.waitForTimeout(2200);
      await page.screenshot({ path: path.join(here, 'shots',
        `${name}-${dev}-${lang}.png`) });
      await ctx.close();
    }
  }
}
await browser.close();
