// Pictures of each email: desktop, phone, phone in dark mode.
//   node lab/w-motion-email-visual/shoot-emails.mjs <html-dir> <out>
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';

const [dir, out] = process.argv.slice(2).map((p) => path.resolve(p));
mkdirSync(out, { recursive: true });
const views = [
  ['desktop', { width: 1000, height: 900 }, 'light', 1],
  ['phone', { width: 390, height: 800 }, 'light', 2],
  ['phone-dark', { width: 390, height: 800 }, 'dark', 2],
  ['desktop-dark', { width: 1000, height: 900 }, 'dark', 1],
];
const b = await chromium.launch();
for (const f of readdirSync(dir).filter((x) => x.endsWith('.html'))) {
  for (const [v, viewport, scheme, dpr] of views) {
    const ctx = await b.newContext({ viewport, colorScheme: scheme,
      deviceScaleFactor: dpr });
    const p = await ctx.newPage();
    await p.goto('file://' + path.join(dir, f));
    await p.screenshot({ path: path.join(out,
      `${f.replace('.html', '')}-${v}.jpg`), fullPage: true,
    type: 'jpeg', quality: 80 });
    await ctx.close();
  }
}
await b.close();
