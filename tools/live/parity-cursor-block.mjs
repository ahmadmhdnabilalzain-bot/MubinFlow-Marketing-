// Free local proof of unit parity-cursor-block (T08): a cursor-piece
// block built through the order's own assemble(), opened in headless
// Chromium. For three cursors, the pointer travels 20 steps across the
// mount; each step the cursor canvas is read and compared with the one
// before. Touch and reduced motion are opened too. Numbers only; nothing
// is judged.   node --import tsx tools/live/parity-cursor-block.mjs
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from '../lib/web-assemble.mjs';

const page = (props) => '<!doctype html><html lang="en" dir="ltr"><head>'
  + '<meta charset="utf-8"><meta name="viewport" content="width=device-'
  + 'width,initial-scale=1"><title>Cursor</title></head><body style='
  + '"margin:0"><h1>Marsa Roasters</h1><div data-mf-block="cursor-piece" '
  + `data-mf-props='${JSON.stringify(props)}' style="height:260px">`
  + '<p>Thursday roast</p><a href="/menu">Menu</a></div></body></html>';
const CURSORS = ['silky', 'rope', 'crosshair'];
const built = {};
for (const cursor of CURSORS) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `pcb-${cursor}-`));
  const r = await assemble(page({ cursor }), { dir, files: [] });
  console.log(`assembled ${cursor}: ok=${r.ok} `
    + `runtime gzip=${r.runtime?.gzip}`);
  if (!r.ok) { console.log(JSON.stringify(r.faults)); process.exit(1); }
  fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  built[cursor] = await new Promise((ok) => {
    const s = http.createServer((q, res) => {
      const p = (q.url ?? '/').split('?')[0];
      if (p === '/favicon.ico') return res.writeHead(204).end();
      const f = path.join(dir, p === '/' ? 'index.html' : p);
      if (!fs.existsSync(f)) return res.writeHead(404).end();
      res.writeHead(200, { 'content-type': f.endsWith('.js')
        ? 'text/javascript' : 'text/html' }).end(fs.readFileSync(f));
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}
const req = createRequire(path.resolve('packages/site-runtime/package.json'));
const { chromium } = req('playwright-core');
const { findChromium } = await import(
  '../../packages/site-look/src/chromium.ts');
const browser = await chromium.launch({ executablePath: await findChromium() });
const GRAB = () => {
  const c = document.querySelector('[data-mf-block] canvas');
  if (!c) return null;
  const t = document.createElement('canvas'); t.width = 48; t.height = 24;
  const x = t.getContext('2d'); x.drawImage(c, 0, 0, 48, 24);
  return Array.from(x.getImageData(0, 0, 48, 24).data);
};
const differs = (a, b) => { let n = 0;
  for (let i = 0; i < a.length; i += 4) {
    if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1])
      + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 6) n++;
  } return n; };
for (const w of [390, 1440]) {
  for (const cursor of CURSORS) {
    const ctx = await browser.newContext({ viewport: { width: w,
      height: 800 } });
    const pg = await ctx.newPage(); const errs = [];
    pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    pg.on('pageerror', (e) => errs.push(String(e)));
    await pg.goto(`http://127.0.0.1:${built[cursor].address().port}/`);
    await pg.waitForFunction('window.__mf && window.__mf.done');
    const box = await pg.locator('[data-mf-block]').boundingBox();
    const frames = [];
    for (let i = 0; i < 20; i++) {
      await pg.mouse.move(box.x + 10 + (box.width - 20) * (i / 19),
        box.y + box.height * (0.3 + 0.4 * Math.sin(i / 3)), { steps: 2 });
      await pg.waitForTimeout(40);
      frames.push(await pg.evaluate(GRAB));
    }
    let changed = 0, drawn = 0;
    for (let i = 1; i < frames.length; i++) {
      if (differs(frames[i - 1], frames[i]) > 0) changed++;
    }
    for (const f of frames) if (f.some((v, i) => i % 4 === 3 && v > 0)) drawn++;
    console.log(`${w}px ${cursor}: ${JSON.stringify({ frames: frames.length,
      framesWithInk: drawn, stepsThatDiffer: changed,
      consoleErrors: errs.length, errors: errs })}`);
    await ctx.close();
  }
}
for (const [name, o] of [['touch 390px', { viewport: { width: 390,
  height: 800 }, hasTouch: true, isMobile: true }],
['reduced-motion 1440px', { viewport: { width: 1440, height: 800 },
  reducedMotion: 'reduce' }]]) {
  const ctx = await browser.newContext(o); const pg = await ctx.newPage();
  const errs = [];
  pg.on('pageerror', (e) => errs.push(String(e)));
  await pg.goto(`http://127.0.0.1:${built.silky.address().port}/`);
  await pg.waitForFunction('window.__mf && window.__mf.done');
  console.log(`${name}: ${JSON.stringify(await pg.evaluate(() => ({
    canvases: document.querySelectorAll('[data-mf-block] canvas').length,
    pointer: getComputedStyle(document.querySelector('[data-mf-block]'))
      .cursor, state: document.querySelector('[data-mf-block]')
      .getAttribute('data-mf-state') })))} errors=${errs.length}`);
  await ctx.close();
}
await browser.close();
for (const s of Object.values(built)) s.close();
