// Pictures of the client app screens: English and Arabic, light and
// dark, 390 and 1440 wide. Ours only. The app must run on a demo run
// folder with the development sign-in (see HANDOVER.md, the picture
// audit README for how). Usage:
//   node shoot.mjs <url> <out-dir> <screen|all>
// One server shows one run folder: shoot `plan-empty` against a server
// started on a folder with no recommendation, the rest on the full one.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [full, out, which] = process.argv.slice(2);
const empty = full;
const only = which === 'all' ? undefined : which;
mkdirSync(out, { recursive: true });
const PIECE = '/client/piece/00000000-0000-4000-8000-000000b00003';
const SCREENS = [
  ['home', full, '/client'], ['figures', full, '/client/figures'],
  ['piece', full, PIECE], ['plan-full', full, '/client/plan'],
  ['plan-empty', empty, '/client/plan'], ['setup', full, '/client/setup'],
  ['chat', full, '/client/chat'], ['orders', full, '/client/orders'],
];
const SIZES = { phone: { width: 390, height: 844 },
  desktop: { width: 1440, height: 900 } };
const b = await chromium.launch();
const cookies = {};
for (const base of new Set([full, empty])) {
  const c = await b.newContext();
  const p = await c.newPage();
  p.setDefaultTimeout(120000);
  await p.goto(base + '/sign-in');
  await p.selectOption('select', 'owner');
  await p.click('form:has(select) button');
  await p.waitForLoadState('networkidle');
  cookies[base] = await c.cookies();
  await c.close();
}
const log = [];
for (const [name, base, url] of SCREENS) {
  if (only ? name !== only : name === 'plan-empty') continue;
  for (const lang of ['en', 'ar']) for (const theme of ['light', 'dark']) {
    for (const [dev, vp] of Object.entries(SIZES)) {
      const ctx = await b.newContext({ viewport: vp, colorScheme: theme,
        deviceScaleFactor: 1 });
      await ctx.addCookies([...cookies[base],
        { name: 'mf_locale', value: lang, url: base }]);
      const p = await ctx.newPage();
      p.setDefaultTimeout(120000);
      const f = path.join(out, `app-${name}-${lang}-${theme}-${dev}.jpg`);
      try {
        const r = await p.goto(base + url, { waitUntil: 'networkidle' });
        await p.evaluate(() => document.querySelectorAll('nextjs-portal')
          .forEach((n) => n.remove()));
        await p.waitForTimeout(500);
        await p.screenshot({ path: f, type: 'jpeg', quality: 62,
          fullPage: true, clip: undefined });
        log.push(`${r.status()} ${url} ${lang} ${theme} ${dev} ${f}`);
      } catch (e) { log.push(`FAIL ${url} ${lang} ${theme} ${dev}: ${e.message}`); }
      await ctx.close();
    }
  }
}
await b.close();
console.log(log.join('\n'));
