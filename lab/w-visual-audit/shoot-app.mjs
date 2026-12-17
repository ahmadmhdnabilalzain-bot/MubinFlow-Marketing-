// Pictures of the client-facing pages of apps/web, phone and desktop.
// Usage: node lab/w-visual-audit/shoot-app.mjs <base-url> <out-dir>
// The app must be running on a demo run folder with the development
// sign-in (see README.md).
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { shot } from './shot.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [base, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const SIZES = { phone: { width: 390, height: 844 },
  desktop: { width: 1440, height: 900 } };
const PAGES = [
  ['home', '/', null], ['sign-in', '/sign-in', null],
  ['sign-up', '/sign-up', null],
  ['client-home', '/client', 'owner'],
  ['client-chat', '/client/chat', 'owner'],
  ['client-orders', '/client/orders', 'owner'],
  ['client-plan', '/client/plan', 'owner'],
  ['client-setup', '/client/setup', 'owner'],
  ['client-figures', '/client/figures', 'owner'],
  ['client-questions', '/client/questions', 'owner'],
  ['client-waiting', '/client/waiting', 'owner'],
  ['client-home-arabic', '/client?lang=ar', 'owner'],
  ['invoices', '/invoices/demo-bakery', 'owner'],
  ['checkout', '/checkout/demo-bakery', 'owner'],
];
const b = await chromium.launch();
async function links(url, who, cookie) {
  const c = await b.newContext();
  await c.addCookies(cookie);
  const p = await c.newPage();
  await p.goto(base + url, { waitUntil: 'networkidle' });
  const h = await p.$$eval('a[href]', (a) => a.map((x) => x.getAttribute('href')));
  await c.close();
  return h;
}
const cookies = {};
for (const who of ['owner']) {
  const p = await b.newPage();
  p.setDefaultTimeout(120000);
  await p.goto(base + '/sign-in');
  await p.selectOption('select', who);
  await p.click('form:has(select) button');
  await p.waitForLoadState('networkidle');
  cookies[who] = await p.context().cookies();
  await p.close();
}
const seen = new Set();
for (const u of ['/client', '/client/orders', '/client/questions',
  '/client/waiting', '/client/setup']) {
  for (const h of await links(u, 'owner', cookies.owner)) seen.add(h);
}
for (const re of [/^\/client\/job\//, /^\/client\/piece\//,
  /^\/client\/preview\//, /^\/client\/connect\/[^/]+$/]) {
  const h = [...seen].find((x) => re.test(x));
  if (h) PAGES.push([h.slice(1).replace(/\//g, '-'), h, 'owner']);
}
const log = [];
for (const [name, url, who] of PAGES) {
  for (const [dev, vp] of Object.entries(SIZES)) {
    const ctx = await b.newContext({ viewport: vp,
      deviceScaleFactor: dev === 'phone' ? 2 : 1 });
    if (who) await ctx.addCookies(cookies[who]);
    const p = await ctx.newPage();
    p.setDefaultTimeout(120000);
    try {
      const r = await p.goto(base + url, { waitUntil: 'networkidle' });
      // hide the development tool's badge, which is not our page
      await p.evaluate(() => document.querySelectorAll('nextjs-portal')
        .forEach((n) => n.remove()));
      await p.waitForTimeout(800);
      const f = path.join(out, `app-${name}-${dev}.jpg`);
      await shot(p, f);
      log.push(`${r.status()} ${url} ${dev} -> ${f}`);
    } catch (e) { log.push(`FAIL ${url} ${dev}: ${e.message}`); }
    await ctx.close();
  }
}
await b.close();
console.log(log.join('\n'));
