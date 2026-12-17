// Pictures of one HTML file or address, phone and desktop.
// Usage: node lab/w-visual-audit/shoot-one.mjs <file-or-url> <name>
//   <out-dir>
import { createRequire } from 'node:module';
import path from 'node:path';
import { shot } from './shot.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const [target, name, out] = process.argv.slice(2);
const url = /^https?:/.test(target) ? target
  : 'file://' + path.resolve(target);
const b = await chromium.launch();
for (const [dev, vp] of [['phone', { width: 390, height: 844 }],
  ['desktop', { width: 1440, height: 900 }]]) {
  const ctx = await b.newContext({ viewport: vp,
    deviceScaleFactor: dev === 'phone' ? 2 : 1 });
  const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForTimeout(800);
  await shot(p, path.join(out, `${name}-${dev}.jpg`));
  await ctx.close();
}
await b.close();
