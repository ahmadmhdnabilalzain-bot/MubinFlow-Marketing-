// Playwright stills + posters. node tools/shoot.mjs [posters|shots]
// Needs `npm run dev` on 4711. SwiftShader, so frame times are not real.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'];
const mode = process.argv[2] || 'shots';
const SIZES = [['desktop', 1600, 1000], ['phone', 780, 1688]];

async function open(b, w, h, url, opts = {}) {
  const p = await b.newPage({ viewport: { width: w, height: h },
    ...opts });
  await p.goto(`${BASE}${url}`);
  await p.waitForFunction('window.__ready === true', null,
    { timeout: 120000 });
  await p.waitForTimeout(1500);
  return p;
}

const b = await chromium.launch({ args: ARGS });
if (mode === 'posters') {
  mkdirSync('public/posters', { recursive: true });
  for (const [n, w, h] of SIZES) {
    const p = await open(b, w, h, '/after.html?bare=1&tier=high');
    const png = await p.screenshot({ type: 'png' });
    await sharp(png).webp({ quality: 80 })
      .toFile(`public/posters/cam-${n}.webp`);
    console.log('poster', n);
    await p.close();
  }
} else {
  mkdirSync('shots', { recursive: true });
  const views = [['after', '/after.html?tier=high'],
    ['before', '/before.html?tier=high'],
    ['after-poster', '/after.html?tier=poster'],
    ['after-low', '/after.html?tier=low']];
  for (const [name, url] of views) for (const [tag, w, h] of
    [['1440', 1440, 900], ['375', 375, 812]]) {
    const p = await open(b, w, h, url, tag === '375'
      ? { deviceScaleFactor: 2, hasTouch: true } : {});
    await p.screenshot({ path: `shots/${name}-${tag}.jpg`, type: 'jpeg',
      quality: 85 });
    console.log('shot', name, tag);
    await p.close();
  }
}
await b.close();
