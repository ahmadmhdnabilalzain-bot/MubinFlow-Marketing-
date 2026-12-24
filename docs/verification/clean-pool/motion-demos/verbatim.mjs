// Runs a page's CSS block exactly as written there, and reads it back.
// node verbatim.mjs  (springs.md and scroll-driven.md; needs playwright)
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../../../..');
const req = createRequire(path.join(root,
  'packages/site-runtime/node_modules/x.js'));
const { chromium } = req('playwright-core');
const css = async (name) => (await readFile(path.join(root,
  'clean-pool/websites/motion', `${name}.md`), 'utf8'))
  .match(/```css\n([\s\S]*?)```/)[1];
const box = 'width:60vw;height:300px;background:#b26a1f;margin:0 auto';
const CASES = [
  ['scroll-driven', 'shot',
    `<div style=height:150vh></div><div class=shot style="${box}"></div>`
    + '<div style=height:150vh></div>'],
  ['springs', 'card', `<div class=card style="${box}"></div>`],
];
const read = (p, cls) => p.$eval(`.${cls}`, (e) => {
  const s = getComputedStyle(e);
  return [s.scale, s.translate, Number(s.opacity).toFixed(2)].join(' | ');
});

const browser = await chromium.launch();
console.log('chromium', browser.version());
for (const [name, cls, body] of CASES) {
  for (const [w, h, calm] of [[1440, 900], [390, 844], [1440, 900, true]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h },
      reducedMotion: calm ? 'reduce' : 'no-preference' });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setContent(`<!doctype html><style>body{margin:0}
${await css(name)}</style>${body}`);
    const seen = [];
    for (const at of name === 'springs' ? [0, 0, 0] : [0.7, 1, 1.4]) {
      const y = await page.$eval(`.${cls}`, (e, k) =>
        e.offsetTop - innerHeight + k * 300, at);
      if (name !== 'springs') await page.evaluate((v) => scrollTo(0, v), y);
      await page.waitForTimeout(name === 'springs' ? 250 + seen.length * 400
        : 300);
      seen.push(await read(page, cls));
      if (w === 390 || w === 1440) {
        await page.screenshot({ path: path.join(import.meta.dirname, 'out',
          `v-${name}-${w}${calm ? '-calm' : ''}-${seen.length}.png`) });
      }
    }
    console.log(name, w, calm ? 'reduced' : 'moving', JSON.stringify(seen),
      `errors ${errors.length}`);
    await page.close();
  }
}
await browser.close();
