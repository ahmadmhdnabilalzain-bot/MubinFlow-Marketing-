// Pictures of the client app screens (ours only): en/ar, light/dark,
// phone 390 and 360, desktop 1440. Usage:
//   node shoot.mjs <base-url> <out-dir> [screen|all] [--quick]
// --quick: English light, 390 and 1440 only. One server shows one run
// folder: shoot plan-empty on a server started on the `empty` run.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const [base, out, which = 'all', flag] = process.argv.slice(2);
const quick = flag === '--quick';
mkdirSync(out, { recursive: true });
const PIECE = '/client/piece/00000000-0000-4000-8000-000000b00003';
const SCREENS = { home: '/client', figures: '/client/figures',
  piece: PIECE, 'plan-full': '/client/plan', 'plan-empty': '/client/plan',
  setup: '/client/setup', chat: '/client/chat',
  orders: '/client/orders', waiting: '/client/waiting' };
const SIZES = { phone: [390, 844], phone360: [360, 740],
  desktop: [1440, 900] };
const langs = quick ? ['en'] : ['en', 'ar'];
const themes = quick ? ['light'] : ['light', 'dark'];
const sizes = quick ? ['phone', 'desktop'] : Object.keys(SIZES);
const names = which === 'all' ? Object.keys(SCREENS)
  .filter((n) => n !== 'plan-empty') : [which];
const b = await chromium.launch();
const c0 = await b.newContext();
const p0 = await c0.newPage();
p0.setDefaultTimeout(120000);
await p0.goto(base + '/sign-in');
await p0.selectOption('select', 'owner');
await Promise.all([p0.waitForURL((u) => !u.pathname.endsWith('/sign-in')),
  p0.click('form:has(select) button')]);
const cookies = await c0.cookies();
await c0.close();
const log = [];
for (const name of names) for (const lang of langs) {
  for (const theme of themes) for (const dev of sizes) {
    const [width, height] = SIZES[dev];
    const ctx = await b.newContext({ viewport: { width, height },
      colorScheme: theme, deviceScaleFactor: 1, bypassCSP: true });
    await ctx.addCookies([...cookies,
      { name: 'mf_locale', value: lang, url: base }]);
    const p = await ctx.newPage();
    p.setDefaultTimeout(120000);
    const f = path.join(out, `app-${name}-${lang}-${theme}-${dev}.jpg`);
    try {
      const r = await p.goto(base + SCREENS[name],
        { waitUntil: 'networkidle' });
      await p.evaluate(() => document.querySelectorAll('nextjs-portal')
        .forEach((n) => n.remove()));
      if (p.url().includes('/sign-in')) throw new Error('signed out');
      // A full-page picture has no bottom edge to float over: the bar
      // is set at the foot of the page instead of the middle.
      await p.addStyleTag({ content: 'body{position:relative}'
        + 'nav.fixed{position:absolute!important}' });
      await p.waitForTimeout(900);
      await p.screenshot({ path: f, type: 'jpeg', quality: 70,
        fullPage: true });
      log.push(`${r.status()} ${name} ${lang} ${theme} ${dev}`);
    } catch (e) { log.push(`FAIL ${name} ${lang} ${theme} ${dev}: ${e.message}`); }
    await ctx.close();
  }
}
await b.close();
console.log(log.join('\n'));
