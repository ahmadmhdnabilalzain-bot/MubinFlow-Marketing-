// Free local proof of unit parity-particle-path (T31b): an SVG path of a
// stand-in mark formed by particles, through the order's own build step
// and headless Chromium (software GL). Numbers only; nothing is judged.
// Pointer scatter is the package's own (tests/browser.test.ts), not run here.
//   node --import tsx tools/live/parity-particle-path.mjs
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from '../lib/web-assemble.mjs';
import { page } from './web-adapters/markup-page.mjs';

const MARK = 'M240 20 L440 100 L240 180 L40 100 Z '
  + 'M210 80 L210 120 L270 120 L270 80 Z';
const WORD = process.env.PROOF_WORD === '1';
const shape = WORD ? { word: 'Dubai' } : { path: MARK };
const block = (extra = {}) => `<div data-mf-block="particle-form" `
  + `data-mf-props='${JSON.stringify({ ...shape, start: 'scattered',
    seed: 2, label: 'Marsa Roasters mark', ...extra })}' `
  + `style="width:480px;height:200px"><p>Marsa Roasters</p></div>`;

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ppp-'));
const r = await assemble(page([block()]), { dir, files: [] });
console.log(`assembled ok=${r.ok}; blocks: ${r.blocks?.join(', ')}`);
if (!r.ok) { console.log(JSON.stringify(r.faults)); process.exit(1); }
fs.writeFileSync(path.join(dir, 'index.html'), r.html);

const srv = await new Promise((ok) => {
  const s = http.createServer((q, res) => {
    const p = (q.url ?? '/').split('?')[0];
    const f = path.join(dir, p === '/' ? 'index.html' : p);
    if (p === '/favicon.ico') return res.writeHead(204).end();
    if (!fs.existsSync(f)) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': f.endsWith('.js')
      ? 'text/javascript' : 'text/html' }).end(fs.readFileSync(f));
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

// Counts lit pixels of the particle canvas: all, in the hole, in a
// 40 px strip left of the mark (the mark's own box starts at x = 40).
const COUNT = () => {
  const c = document.querySelector('[data-mf-block] canvas');
  if (!c) return null;
  const k = c.width / 480, g = c.getContext('2d');
  const lit = (x, y, w, h) => { const d = g.getImageData(Math.round(x * k),
    Math.round(y * k), Math.max(1, Math.round(w * k)),
    Math.max(1, Math.round(h * k))).data; let n = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return n; };
  return { all: lit(0, 0, 480, 200), hole: lit(215, 85, 50, 30),
    left: lit(0, 0, 25, 200) };
};
const line = (s, o) => console.log(`${s}: ${JSON.stringify(o)}`);
for (const [w, mode] of [[390, 'normal'], [1440, 'normal'],
  [390, 'reduced-motion'], [1440, 'reduced-motion']]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 },
    reducedMotion: mode === 'reduced-motion' ? 'reduce' : 'no-preference' });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  pg.on('pageerror', (e) => errors.push(String(e)));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
  await pg.waitForSelector('[data-mf-block] canvas', { timeout: 15000 });
  await pg.waitForTimeout(150);
  const early = await pg.evaluate(COUNT);
  await pg.waitForTimeout(5000);
  const late = await pg.evaluate(COUNT);
  line(`${w}px ${mode}`, { consoleErrors: errors.length,
    errors: errors.slice(0, 2), early, late });
  await ctx.close();
}
await browser.close(); srv.close();
