// node scripts/clip.mjs <page> <selector> <width> <out.png> [--ar]
import { createRequire } from 'node:module';
const require = createRequire('/opt/node-tools/');
const { chromium } = require('playwright');
const [page, sel, w, out, ...f] = process.argv.slice(2);
const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: +w, height: 900 },
  reducedMotion: 'reduce' });
const p = await c.newPage();
await p.goto(`http://localhost:4801/${page}.html${f[0] ? '?lang=ar' : ''}`,
  { waitUntil: 'networkidle' });
await p.waitForTimeout(500);
await p.locator(sel).first().screenshot({ path: out });
await b.close();
