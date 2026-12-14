// Bake the settled pile and cluster to jpg posters (no copy, no HUD).
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const OUT = new URL('../public/posters/', import.meta.url).pathname;
const GL = ['--use-gl=angle', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const SIZES = { desktop: [1600, 1000], phone: [390, 844] };
const JOBS = [['pile', '01-pile', 7], ['repel', '02-repel', 1]];

const browser = await chromium.launch({ args: GL });
for (const [name, page, secs] of JOBS) {
  for (const [kind, [w, h]] of Object.entries(SIZES)) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h },
      deviceScaleFactor: kind === 'phone' ? 2 : 1 });
    const p = await ctx.newPage();
    await p.goto(`${BASE}/${page}.html?tier=high&manual=1`);
    await p.waitForFunction(() => window.__ready);
    await p.addStyleTag({ content: '.copy,.hud{display:none!important}' });
    await p.evaluate((s) => window.__phys.advance(s), secs);
    await p.screenshot({ path: `${OUT}${name}-${kind}.jpg`, type: 'jpeg',
      quality: 82 });
    await ctx.close();
  }
}
await browser.close();
