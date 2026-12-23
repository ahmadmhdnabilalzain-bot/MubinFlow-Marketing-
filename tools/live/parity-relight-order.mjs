// Free local proof of unit parity-relight-order (T26, T26b, T28): one
// stand-in photo (a generated test picture, not a client's) lit three
// ways through the order's own build step (point, window, tri) and then
// with a baked depth file, in headless Chromium (software GL). Numbers
// only; nothing is judged.
//   node --import tsx tools/live/parity-relight-order.mjs
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from '../lib/web-assemble.mjs';

const fx = await import('../../packages/image-effects/src/index.ts');
const dir0 = fs.mkdtempSync(path.join(os.tmpdir(), 'pro-'));
// a generated stand-in picture: a warm-to-cool gradient with a disc
const lampPng = () => {
  const r = fx.marketingRaster(480, 320);
  for (let y = 0; y < 320; y++) for (let x = 0; x < 480; x++) {
    const t = (x / 480 + y / 320) / 2;
    const disc = Math.hypot(x - 240, y - 170) < 90 ? 0.25 : 0;
    r.data.set([Math.min(1, 0.85 - 0.6 * t + disc), Math.min(1, 0.7 - 0.4
      * t + disc), Math.min(1, 0.49 - 0.1 * t + disc), 1], (y * 480 + x) * 4);
  }
  return fx.marketingPng(r);
};
const make = (light, model) => {
  const dir = path.join(dir0, `${light}${model ? '-baked' : ''}`);
  fs.mkdirSync(path.join(dir, 'media'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'media/lamp.png'), lampPng());
  return dir;
};
const ramp = { id: 'proof-ramp', standIn: false, async run(image) {
  const data = new Float32Array(image.width * image.height);
  for (let y = 0; y < image.height; y++) for (let x = 0; x < image.width;
    x++) data[y * image.width + x] = 1 - x / (image.width - 1);
  return { width: image.width, height: image.height, data };
} };
const page = (props) => `<!doctype html><html lang="en" dir="ltr"><head>`
  + '<meta name="viewport" content="width=device-width,initial-scale=1">'
  + `<title>Majlis Lamps</title></head><body style="margin:0"><h1>Majlis `
  + `Lamps</h1><div data-mf-block="depth-relight" data-mf-props='${
    JSON.stringify(props)}' style="position:relative;width:100%;`
  + 'max-width:480px"><img src="media/lamp.png" alt="A brass lamp" '
  + 'style="width:100%;height:auto"></div></body></html>';

const cases = [['point', { light: 'point' }, false],
  ['window', { light: 'window' }, false],
  ['tri', { light: 'tri', angle: 22, heightScale: 0.3, bump: 3 }, false],
  ['tri-baked-depth', { light: 'tri', angle: 22, heightScale: 0.3,
    bump: 3 }, true]];
const built = {};
for (const [name, props, baked] of cases) {
  const dir = make(name, baked);
  const r = await assemble(page(props), { dir, files: ['media/lamp.png'],
    ...(baked ? { depthModel: ramp } : {}) });
  console.log(`${name}: assembled ok=${r.ok}; depth file: ${
    /data-mf-depth="([^"]+)"/.exec(r.html ?? '')?.[1] ?? 'none'}`);
  if (!r.ok) { console.log(JSON.stringify(r.faults)); process.exit(1); }
  fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  built[name] = dir;
}

const mime = { '.js': 'text/javascript', '.png': 'image/png' };
const serve = (dir) => new Promise((ok) => {
  const s = http.createServer((q, res) => {
    const p = (q.url ?? '/').split('?')[0];
    const f = path.join(dir, p === '/' ? 'index.html' : p);
    if (p === '/favicon.ico') return res.writeHead(204).end();
    if (!fs.existsSync(f)) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': mime[path.extname(f)]
      ?? 'text/html' }).end(fs.readFileSync(f));
  });
  s.listen(0, '127.0.0.1', () => ok(s));
});
const req = createRequire(path.resolve('packages/site-runtime/package.json'));
const { chromium } = req('playwright-core');
const { findChromium } = await import(
  '../../packages/site-look/src/chromium.ts');
const browser = await chromium.launch({ executablePath: await findChromium(),
  args: ['--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

// mean luminance of the canvas in a 6 x 4 grid
const GRID = () => {
  const c = document.querySelector('[data-mf-block] canvas');
  if (!c) return null;
  const t = document.createElement('canvas');
  t.width = c.width; t.height = c.height;
  const g = t.getContext('2d'); g.drawImage(c, 0, 0);
  const d = g.getImageData(0, 0, t.width, t.height).data;
  const out = [];
  for (let gy = 0; gy < 4; gy++) for (let gx = 0; gx < 6; gx++) {
    let s = 0, n = 0;
    for (let y = Math.floor(gy * t.height / 4); y < (gy + 1) * t.height / 4;
      y += 2) for (let x = Math.floor(gx * t.width / 6);
      x < (gx + 1) * t.width / 6; x += 2) {
      const i = (y * t.width + x) * 4;
      s += (d[i] + d[i + 1] + d[i + 2]) / 765; n++;
    }
    out.push(Math.round(s / n * 1000) / 1000);
  }
  return out;
};
const frames = {};
for (const [name] of cases) {
  const srv = await serve(built[name]);
  for (const [w, mode] of [[390, 'normal'], [1440, 'normal'],
    [390, 'reduced-motion']]) {
    const ctx = await browser.newContext({ viewport: { width: w,
      height: 800 }, reducedMotion: mode === 'reduced-motion'
      ? 'reduce' : 'no-preference' });
    const pg = await ctx.newPage();
    const errors = [], depthLoads = [];
    pg.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    pg.on('pageerror', (e) => errors.push(String(e)));
    pg.on('response', (r) => { if (/baked\/depth-/.test(r.url()))
      depthLoads.push(r.status()); });
    await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
    await pg.waitForSelector('[data-mf-block] canvas', { timeout: 15000 });
    await pg.waitForTimeout(400);
    const grid = await pg.evaluate(GRID);
    if (w === 1440) frames[name] = grid;
    console.log(`${name} ${w}px ${mode}: ${JSON.stringify({
      consoleErrors: errors.length, errors: errors.slice(0, 2),
      depthFileLoads: depthLoads, lit: Math.max(...grid) > 0.05 })}`);
    await ctx.close();
  }
  srv.close();
}
const diff = (a, b) => Math.round(a.reduce((s, v, i) => s + Math.abs(
  v - b[i]), 0) / a.length * 10000) / 10000;
console.log('mean grid difference between frames (1440 px):');
for (const [a, b] of [['point', 'window'], ['point', 'tri'],
  ['window', 'tri'], ['tri', 'tri-baked-depth']])
  console.log(`  ${a} vs ${b}: ${diff(frames[a], frames[b])}`);
const t = frames.tri;
console.log(`tri light: brightest cell ${Math.max(...t)}, darkest cell `
  + `${Math.min(...t)}`);
console.log(`window light: brightest cell ${Math.max(...frames.window)}, `
  + `darkest cell ${Math.min(...frames.window)}`);
await browser.close();
