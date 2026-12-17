// Pictures of the screens that show the four formerly held Arabic
// parts, phone 390 and desktop 1440, light and dark.
// Usage: node lab/w-arabic-pending/shoot.mjs <base-url> <out-dir>
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { shot } from '../w-visual-audit/shot.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const [base, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const SIZES = { phone: { width: 390, height: 844 },
  desktop: { width: 1440, height: 900 } };
const b = await chromium.launch();
const sp = await b.newPage();
sp.setDefaultTimeout(120000);
await sp.goto(`${base}/sign-in`);
await sp.selectOption('select', 'owner');
await sp.click('form:has(select) button');
await sp.waitForLoadState('networkidle');
const cookies = await sp.context().cookies();
const lp = await b.newPage();
await lp.context().addCookies(cookies);
await lp.goto(`${base}/client?lang=ar`, { waitUntil: 'networkidle' });
const jobs = await lp.$$eval('a[href^="/client/job/"]',
  (a) => [...new Set(a.map((x) => x.getAttribute('href')))]);
const PAGES = [['sign-up-terms', '/sign-up?step=business&email=a%40example.test&lang=ar', false],
  ['checkout', '/checkout/demo-bakery?lang=ar', true],
  ['client-help', '/client?lang=ar', true, 'help'],
  ...jobs.slice(0, 3).map((h) => [h.slice(1).replace(/\//g, '-'),
    `${h}?lang=ar`, true, 'help'])];
const log = [];
for (const [name, url, auth, extra] of PAGES) {
  for (const [dev, vp] of Object.entries(SIZES)) {
    for (const scheme of ['light', 'dark']) {
      const ctx = await b.newContext({ viewport: vp, colorScheme: scheme,
        deviceScaleFactor: dev === 'phone' ? 2 : 1 });
      if (auth) await ctx.addCookies(cookies);
      const p = await ctx.newPage();
      p.setDefaultTimeout(120000);
      try {
        const r = await p.goto(base + url, { waitUntil: 'networkidle' });
        await p.evaluate(() => document.querySelectorAll('nextjs-portal')
          .forEach((n) => n.remove()));
        if (extra === 'help') {
          const open = p.getByText('تحتاج مساعدة؟').first();
          if (await open.count()) await open.click();
        }
        await p.waitForTimeout(600);
        const f = path.join(out, `${name}-${dev}-${scheme}.jpg`);
        await shot(p, f);
        log.push(`${r.status()} ${url} ${dev} ${scheme} -> ${f}`);
      } catch (e) { log.push(`FAIL ${url} ${dev} ${scheme}: ${e.message}`); }
      await ctx.close();
    }
  }
}
await b.close();
console.log(log.join('\n'));
