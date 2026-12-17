// Quick pictures of a few client pages: node quick.mjs <out> <path>...
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, ...paths] = process.argv.slice(2);
const base = 'http://localhost:4511';
const b = await chromium.launch();
const c0 = await b.newContext();
const p0 = await c0.newPage();
await p0.goto(base + '/sign-in');
await p0.selectOption('select', 'owner');
await p0.click('form:has(select) button');
await p0.waitForLoadState('networkidle');
const cookies = await c0.cookies();
for (const [name, w, h] of [['phone', 390, 844], ['desktop', 1440, 900]]) {
  for (const path of paths) {
    const anon = path.startsWith('/sign');
    const c = await b.newContext({ viewport: { width: w, height: h },
      deviceScaleFactor: 1 });
    if (!anon) await c.addCookies(cookies);
    const p = await c.newPage();
    await p.goto(base + path, { waitUntil: 'networkidle' });
    const f = `${out}/${path.replace(/\W+/g, '-').replace(/^-|-$/g, '')}-${name}.png`;
    await p.screenshot({ path: f, fullPage: true });
    await c.close();
  }
}
await b.close();
