// Playwright stills. Usage: node tools/shoot.mjs <demo> [more demos]
// Needs a running dev server (npm run dev) on port 4711.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import { DEMOS } from './demos.mjs';

const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const GL = ['--use-gl=angle', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const VIEWS = {
  d: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  m: { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true },
};

const names = process.argv.slice(2);
const browser = await chromium.launch({ args: GL });
for (const name of names.length ? names : Object.keys(DEMOS)) {
  for (const [v, opts] of Object.entries(VIEWS)) {
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
    page.on('console', (m) => m.type() === 'error'
      && console.log('CONSOLE', m.text()));
    await DEMOS[name](page, v, BASE);
    await ctx.close();
  }
}
await browser.close();
