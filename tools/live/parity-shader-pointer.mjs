// Free local proof of unit parity-shader-pointer (T02): a shader block
// with `pointer` set, built through the order's own assemble(), opened
// in headless Chromium (software GL). The shader runs at speed 0 so two
// frames differ only because of the pointer. Numbers only; nothing is
// judged.   node --import tsx tools/live/parity-shader-pointer.mjs
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from '../lib/web-assemble.mjs';

const W = 400, H = 240;
// a real photograph under the ripples: nothing is drawn in code
const PIC = 'skills/web-developer/templates/cap-camera-starter'
  + '/public/models/brass_vase_03'
  + '/textures/brass_vase_03_diff_1k.jpg';
const IMG = '<img src="shop.jpg" alt="Brass vase" width="100%">';
const html = (pointer) => '<!doctype html>\n<html lang="en" dir="ltr"><head>'
  + '<meta charset="utf-8"><meta name="viewport" content="width=device-width'
  + ',initial-scale=1"><title>Pointer</title></head><body style="margin:0">'
  + '<h1>Marsa Roasters</h1><div data-mf-block="shader-ripples" '
  + `data-mf-props='${JSON.stringify({ shader: 'pond-rings', speed: 0,
    pointer })}' style="width:${W}px;height:${H}px">${IMG}<p>Thursday roast</p>`
  + '</div></body></html>';
const built = {};
for (const mode of ['off', 'follow', 'hold']) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `psp-${mode}-`));
  fs.copyFileSync(PIC, path.join(dir, 'shop.jpg'));
  const r = await assemble(html(mode), { dir, files: ['shop.jpg'] });
  console.log(`assembled pointer=${mode}: ok=${r.ok}`);
  if (!r.ok) { console.log(JSON.stringify(r.faults)); process.exit(1); }
  fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  built[mode] = await new Promise((ok) => {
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
const browser = await chromium.launch({ executablePath: await findChromium(),
  args: ['--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const GRAB = () => {
  const c = document.querySelector('[data-mf-block] canvas');
  const t = document.createElement('canvas'); t.width = 40; t.height = 24;
  const x = t.getContext('2d'); x.drawImage(c, 0, 0, 40, 24);
  return Array.from(x.getImageData(0, 0, 40, 24).data);
};
const pixels = (a, b) => { let n = 0, sum = 0;
  for (let i = 0; i < a.length; i += 4) {
    const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1])
      + Math.abs(a[i + 2] - b[i + 2]);
    sum += d; if (d > 6) n++; }
  return { differing: n, of: a.length / 4, l1: sum }; };
const line = (s, o) => console.log(`${s}: ${JSON.stringify(o)}`);
async function open(mode, o) {
  const ctx = await browser.newContext(o);
  const pg = await ctx.newPage(); pg.errors = [];
  pg.on('console', (m) => {
    if (m.type() === 'error') pg.errors.push(m.text());
  });
  pg.on('pageerror', (e) => pg.errors.push(String(e)));
  await pg.goto(`http://127.0.0.1:${built[mode].address().port}/`);
  await pg.waitForSelector('[data-mf-block] canvas');
  await pg.waitForTimeout(400);
  pg.box = await pg.locator('[data-mf-block]').boundingBox();
  return pg;
}
const at = (pg, fx) => pg.mouse.move(pg.box.x + pg.box.width * fx,
  pg.box.y + pg.box.height / 2);
for (const [w, mode] of [[390, 'normal'], [1440, 'normal'],
  [390, 'reduced-motion'], [1440, 'reduced-motion']]) {
  const reduced = mode === 'reduced-motion';
  const o = { viewport: { width: w, height: 800 },
    reducedMotion: reduced ? 'reduce' : 'no-preference' };
  for (const m of ['off', 'follow', 'hold']) {
    const pg = await open(m, o);
    const rest = await pg.evaluate(GRAB);
    await at(pg, 0.2); await pg.waitForTimeout(900);
    const l = await pg.evaluate(GRAB);
    await at(pg, 0.8); await pg.waitForTimeout(900);
    const r = await pg.evaluate(GRAB);
    await pg.mouse.move(pg.box.x + pg.box.width + 80, pg.box.y + 400);
    await pg.waitForTimeout(1600);
    const after = await pg.evaluate(GRAB);
    line(`${w}px ${mode} pointer=${m}`, { consoleErrors: pg.errors.length,
      leftVsRight: pixels(l, r), restVsLeft: pixels(rest, l),
      afterLeaveVsRest: pixels(after, rest) });
    await pg.context().close();
  }
}
const t = await open('hold', { viewport: { width: 390, height: 800 },
  hasTouch: true, isMobile: true });
const rest = await t.evaluate(GRAB);
await t.touchscreen.tap(t.box.x + t.box.width * 0.7, t.box.y + 100);
await t.waitForTimeout(900);
const held = await t.evaluate(GRAB);
await t.waitForTimeout(3200);
const gone = await t.evaluate(GRAB);
line('390px touch tap (hold mode): leans for about 1.6 s, then lets go',
  { restVsTapped: pixels(rest, held), restAfter3s: pixels(rest, gone),
    consoleErrors: t.errors.length });
await browser.close(); Object.values(built).forEach((s) => s.close());
