// Evidence shots. usage: node tools/shoot.mjs <name> <query> [w h dpr]
// e.g. node tools/shoot.mjs hero-en-1440 "lang=en&t=2.4" 1440 900 1
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4811';
const [name, query = '', w = '1440', h = '900', dpr = '1'] =
  process.argv.slice(2);
const mobile = +w < 600;

const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({
  viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr,
  isMobile: mobile, hasTouch: mobile });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('ERR', e.message));
page.on('console', (m) => ['error', 'warning'].includes(m.type())
  && console.log(m.type(), m.text().slice(0, 240)));
await page.goto(`${BASE}/?${query}`);
await page.waitForFunction('window.__ready === true && window.__fonts',
  null, { timeout: 90000 }).catch(() => console.log('not ready'));
await page.waitForTimeout(+(process.env.WAIT || 4000));
await page.screenshot({ path: `shots/${name}.png` });
console.log('shot', name);
await browser.close();
