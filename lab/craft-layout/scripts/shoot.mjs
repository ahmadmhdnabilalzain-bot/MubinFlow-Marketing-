// node scripts/shoot.mjs <page> <name> [--ar] [--film n]
// Full-page JPG at 1440 and 375, reduced motion so reveals are settled.
// --film n: n viewport shots at even scroll steps, stitched side by side.
import { createRequire } from 'node:module';
const require = createRequire('/opt/node-tools/');
const { chromium } = require('playwright');
const [page, name, ...flags] = process.argv.slice(2);
const ar = flags.includes('--ar');
const film = flags.includes('--film') ? +flags[flags.indexOf('--film') + 1] : 0;
const base = process.env.BASE || 'http://localhost:4801';
const n = page[0];
const b = await chromium.launch();
for (const w of [1440, 375]) {
  const ctx = await b.newContext({
    viewport: { width: w, height: w > 600 ? 900 : 812 },
    reducedMotion: film ? 'no-preference' : 'reduce',
  });
  const p = await ctx.newPage();
  await p.goto(`${base}/${page}.html${ar ? '?lang=ar' : ''}`,
    { waitUntil: 'networkidle' });
  await p.waitForTimeout(600);
  const out = `shots/${n}-${name}-${w}${ar ? '-ar' : ''}`;
  if (!film) {
    await p.screenshot({ path: out + '.jpg', fullPage: true, quality: 82,
      type: 'jpeg' });
  } else {
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    const vh = p.viewportSize().height;
    for (let i = 0; i < film; i++) {
      await p.evaluate((y) => window.scrollTo(0, y),
        ((H - vh) * i) / (film - 1));
      await p.waitForTimeout(500);
      await p.screenshot({ path: `${out}-f${i}.png` });
    }
  }
  await ctx.close();
}
await b.close();
