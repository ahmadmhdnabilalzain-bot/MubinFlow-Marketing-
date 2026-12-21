// Free local proof of unit parity-mark-3d (T13): a stand-in UAE shop mark
// (an arch with a window and a dot, fictional) extruded through the
// order's own build step, probed with the asset pipe, and the turning
// stage opened in headless Chromium (software GL). Numbers only; nothing
// is judged (4tr).
//   node --import tsx tools/live/parity-mark-3d.mjs [frames-dir]
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from '../lib/web-assemble.mjs';
import { page } from './web-adapters/markup-page.mjs';
import { makeIO, measure, checkBudget } from
  '../../packages/asset-pipe/src/index.ts';

const MARK = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
  + '<path fill="#0b3d2e" d="M10 90V45Q10 10 50 10Q90 10 90 45V90Z '
  + 'M30 80V48Q30 28 50 28Q70 28 70 48V80Z"/>'
  + '<circle cx="50" cy="55" r="7" fill="#c8a24a"/></svg>';
const frames = process.argv[2] ? path.resolve(process.argv[2]) : null;
if (frames) fs.mkdirSync(frames, { recursive: true });

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pm3-'));
fs.writeFileSync(path.join(dir, 'mark.svg'), MARK);
const block = '<div data-mf-block="mark-3d" data-mf-props=\'{"depth":0.06}\''
  + ' style="width:100%;height:420px"><img src="mark.svg" alt="Marsa '
  + 'Roasters arch mark"></div>';
const ctx = { dir, files: ['mark.svg'] };
const r = await assemble(page([block]), ctx);
console.log(`assembled ok=${r.ok}; blocks: ${r.blocks?.join(', ')}`);
if (!r.ok) { console.log(JSON.stringify(r.faults)); process.exit(1); }
fs.writeFileSync(path.join(dir, 'index.html'), r.html);

const glbFile = r.baked[0].files[0];
const bytes = fs.readFileSync(path.join(dir, glbFile));
const doc = await (await makeIO()).readBinary(new Uint8Array(bytes));
const m = measure(doc, bytes.length);
console.log(`glb ${glbFile}: ${JSON.stringify(m)}`);
for (const tier of ['phone', 'desktop']) {
  console.log(`budget ${tier}: ${checkBudget(m, tier).map((l) => `${l.key} `
    + `${l.used}/${l.limit} ${l.ok ? 'ok' : 'OVER'}`).join('; ')}`);
}
const mount = r.html.match(/<div[^>]*data-mf-baked="mark-3d"[^>]*>/s)[0];
console.log(`mount: ${/data-mf-block="post-grade"/.test(mount)
  ? 'post-grade stage' : 'NOT a stage'}; model prop `
  + `${mount.includes(glbFile) ? 'points at the baked glb' : 'MISSING'}`);

const TYPES = { '.html': 'text/html', '.js': 'text/javascript',
  '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml' };
const srv = await new Promise((ok) => {
  const s = http.createServer((q, res) => {
    const p = (q.url ?? '/').split('?')[0];
    const f = path.join(dir, p === '/' ? 'index.html' : p);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      return res.writeHead(p === '/favicon.ico' ? 204 : 404).end();
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)]
      ?? 'application/octet-stream' }).end(fs.readFileSync(f));
  });
  s.listen(0, '127.0.0.1', () => ok(s));
});
const req = createRequire(path.resolve('packages/site-runtime/package.json'));
const { chromium } = req('playwright-core');
const { findChromium } = await import(
  '../../packages/site-look/src/chromium.ts');
const cv = createRequire(path.resolve('packages/vectorise/package.json'))(
  '@napi-rs/canvas');
const browser = await chromium.launch({ executablePath: await findChromium(),
  args: ['--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

/** Pixels that differ by more than 24 in any channel, and non-blank. */
async function differ(a, b) {
  const [x, y] = await Promise.all([cv.loadImage(a), cv.loadImage(b)]);
  const g = (i) => { const c = cv.createCanvas(i.width, i.height);
    const k = c.getContext('2d'); k.drawImage(i, 0, 0);
    return k.getImageData(0, 0, i.width, i.height).data; };
  const [p, q] = [g(x), g(y)];
  let n = 0, ink = 0;
  for (let i = 0; i < p.length; i += 4) {
    if (Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]),
      Math.abs(p[i + 2] - q[i + 2])) > 24) n++;
    if (p[i + 2] < 200 || p[i] < 200) ink++;
  }
  return { differ: n, of: p.length / 4, dark: ink };
}

for (const [w, mode] of [[390, 'normal'], [1440, 'normal'],
  [390, 'reduced-motion'], [1440, 'reduced-motion']]) {
  const c = await browser.newContext({ viewport: { width: w, height: 900 },
    reducedMotion: mode === 'reduced-motion' ? 'reduce' : 'no-preference' });
  const pg = await c.newPage();
  const errors = [];
  pg.on('console', (e) => { if (e.type() === 'error') errors.push(e.text()); });
  pg.on('pageerror', (e) => errors.push(String(e)));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
  await pg.waitForSelector('[data-mf-baked="mark-3d"] canvas',
    { timeout: 20000 }).catch(() => {});
  const canvases = await pg.locator('[data-mf-baked="mark-3d"] canvas')
    .count();
  await pg.waitForTimeout(1500);
  const box = pg.locator('[data-mf-baked="mark-3d"]');
  const one = await box.screenshot();
  await pg.waitForTimeout(2500);
  const two = await box.screenshot();
  const d = await differ(one, two);
  if (frames) {
    fs.writeFileSync(path.join(frames, `mark-${w}-${mode}.png`), two);
  }
  console.log(`${w}px ${mode}: ${JSON.stringify({ canvases,
    consoleErrors: errors.length, errors: errors.slice(0, 2), ...d })}`);
  await c.close();
}
const nojs = await browser.newContext({ javaScriptEnabled: false,
  viewport: { width: 390, height: 900 } });
const np = await nojs.newPage();
await np.goto(`http://127.0.0.1:${srv.address().port}/`);
console.log(`no script: ${JSON.stringify(await np.evaluate(() => {
  const i = document.querySelector('[data-mf-baked="mark-3d"] img');
  return { img: !!i, alt: i?.alt, loaded: i?.complete
    && i.naturalWidth > 0 };
}))}`);
await browser.close(); srv.close();
