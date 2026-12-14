// Frame series: scroll to N positions, shoot, and measure voids.
// node scripts/frames.mjs w h lang outdir [steps]
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { mkdirSync } from 'node:fs';

const [w, h, lang, out] = [+process.argv[2], +process.argv[3],
  process.argv[4], process.argv[5]];
const N = +(process.argv[6] || 20);
const BASE = process.env.BASE || 'http://127.0.0.1:4373';
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: w, height: h },
  isMobile: w < 800, hasTouch: w < 800 });
const pg = await ctx.newPage();
const probe = await ctx.newPage();
pg.on('pageerror', (e) => console.log('pageerror:', e.message));
await pg.goto(`${BASE}/${lang}/?scene=force`);
await pg.waitForTimeout(5000);
// Void metric: share of 4x4 cells that hold no lit pixel.
const MEAS = `async (b64) => {
  const im = new Image(); im.src = 'data:image/png;base64,' + b64;
  await im.decode();
  const c = document.createElement('canvas'); c.width = im.width;
  c.height = im.height; const x = c.getContext('2d');
  x.drawImage(im, 0, 0);
  const G = 8; const cw = im.width / G; const ch = im.height / G;
  const grid = [];
  for (let j = 0; j < G; j++) { let row = '';
    for (let i = 0; i < G; i++) {
      const d = x.getImageData(i * cw, j * ch, cw, ch).data;
      let lit = 0;
      for (let k = 0; k < d.length; k += 16)
        if (d[k] + d[k + 1] + d[k + 2] > 150) lit++;
      row += lit / (d.length / 16) > 0.004 ? '#' : '.';
    } grid.push(row); }
  return grid;
}`;
for (let i = 0; i <= N; i++) {
  const f = i / N;
  await pg.evaluate((k) => scrollTo(0, (document.querySelector('.stage')
    .offsetHeight - innerHeight) * k), f);
  await pg.waitForTimeout(1500);
  const buf = await pg.screenshot({ type: 'png' });
  const name = `${out}/f${String(i).padStart(2, '0')}.png`;
  (await import('node:fs')).writeFileSync(name, buf);
  const g = await pg.evaluate(eval(MEAS), buf.toString('base64'));
  const empty = g.join('').split('').filter((c) => c === '.').length;
  console.log(String(i).padStart(2), f.toFixed(2), 'empty cells',
    empty + '/64', g.join('|'));
}
await b.close();
