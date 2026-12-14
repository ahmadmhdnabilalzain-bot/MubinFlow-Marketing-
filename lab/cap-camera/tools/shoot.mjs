// node tools/shoot.mjs <page> [chapters...] : stills at 1440 and 375.
// ?still=N pins chapter N. Output: shots/<page>-<n>-<w>.jpg
import fs from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const SIZES = [
  { w: 1440, h: 900, dpr: 1, tier: 'high', mobile: false, tag: 'wide' },
  { w: 375, h: 812, dpr: 2, tier: 'low', mobile: true, tag: 'tall' },
];
const [page, ...rest] = process.argv.slice(2);
const chapters = rest.length ? rest : ['0', '1', '2', '3'];
const outDir = process.env.OUT || 'shots';

const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
fs.mkdirSync(outDir, { recursive: true });
for (const s of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: s.w,
    height: s.h }, deviceScaleFactor: s.dpr, isMobile: s.mobile,
  hasTouch: s.mobile });
  for (const c of chapters) {
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => console.log('ERR', e.message));
    pg.on('console', (m) => m.type() === 'error'
      && console.log('console', m.text().slice(0, 200)));
    const bare = process.env.BARE ? "&bare=1" : "";
    await pg.goto(`${BASE}/${page}.html?tier=${s.tier}&still=${c}${bare}`);
    await pg.waitForFunction('window.__ready === true', null,
      { timeout: 90000 }).catch(() => console.log('not ready', c));
    await pg.waitForTimeout(1500);
    const file = `${outDir}/${page}-${c}-${s.tag}.jpg`;
    await pg.screenshot({ path: file, type: 'jpeg', quality: 86 });
    const fr = await pg.evaluate(() => document.body.dataset.frame || '');
    console.log('shot', file, fr);
    await pg.close();
  }
  await ctx.close();
}
await browser.close();
