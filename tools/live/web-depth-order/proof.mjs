// Free proof that an order reaches depth-relight (W-GAP-UNIT, T26 and
// T28): the stand-in order SETS.depth, its page built by the assembler
// with the block holding the order's own picture, opened in headless
// Chromium at 390 and 1440 px. Numbers only; no look is judged (4tr).
// Run: node --import tsx tools/live/web-depth-order/proof.mjs <out-dir>
import { emptyDir } from '../empty-dir.mjs';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { assemble } from '../../lib/web-assemble.mjs';
import { SETS } from '../web-orders/sets.mjs';
import { pictures } from '../web-orders/files.mjs';

const out = path.resolve(process.argv[2] ?? 'lab/gap-depth-relight');
emptyDir(out);
fs.mkdirSync(path.join(out, 'site/media'), { recursive: true });
const say = (s) => process.stdout.write(`${s}\n`);
const [card] = await pictures(out, 'majlis', 1);
fs.copyFileSync(card, path.join(out, 'site/media/lamp.png'));
const PAGE = '<!doctype html>\n<html lang="en" dir="ltr"><head><meta '
  + 'charset="utf-8"><meta name="viewport" content="width=device-width,'
  + 'initial-scale=1"><title>Majlis Lamps</title><style>body{margin:0;'
  + 'background:#f4eee4;font:16px system-ui}.hero{position:relative;'
  + 'min-height:240px}.hero img{display:block;width:100%;height:auto}'
  + '</style></head><body><h1>Majlis Lamps</h1><div class="hero" '
  + 'data-mf-block="depth-relight" data-mf-props=\'{"heightScale":0.08,'
  + '"strength":0.03}\'><img src="media/lamp.png" alt="A brass lamp on '
  + 'a dark ground" width="1200" height="630"></div><p>Lamps made in '
  + 'Dubai.</p></body></html>';
const dir = path.join(out, 'site');
const r = await assemble(PAGE, { dir, files: ['media/lamp.png'] });
if (!r.ok) { say(`REFUSED ${JSON.stringify(r.faults)}`); process.exit(1); }
fs.writeFileSync(path.join(dir, 'index.html'), r.html);
say(`order set depth: blocks ${SETS.depth.blocks.join(', ')}`);
say(`assembled: ${r.blocks.join(', ')}; runtime ${r.runtime.bytes} bytes,`
  + ` gzip ${r.runtime.gzip}`);

const req = createRequire(path.resolve('packages/site-runtime/package.json'));
const { chromium } = req('playwright-core');
const { findChromium } = await import(
  '../../../packages/site-look/src/chromium.ts');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript',
  '.png': 'image/png' };
const srv = http.createServer((q, s) => {
  const f = path.join(dir, q.url === '/' ? 'index.html'
    : decodeURIComponent(q.url.split('?')[0]));
  if (q.url === '/favicon.ico') return s.writeHead(204).end();
  if (!fs.existsSync(f)) return s.writeHead(404).end();
  s.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'text/plain' })
    .end(fs.readFileSync(f));
});
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${srv.address().port}/`;
const b = await chromium.launch({ executablePath: await findChromium(),
  args: ['--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const GRAB = () => { const c = document.querySelector('canvas');
  if (!c) return null; const t = document.createElement('canvas');
  t.width = 48; t.height = 24; const x = t.getContext('2d');
  x.drawImage(c, 0, 0, 48, 24);
  return Array.from(x.getImageData(0, 0, 48, 24).data); };
const diff = (a, c) => a && c ? a.reduce((n, v, i) => n + Math.abs(v - c[i]),
  0) / (a.length * 255) : null;
for (const w of [390, 1440]) {
  for (const mode of ['normal', 'reduced', 'no-script']) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 },
      javaScriptEnabled: mode !== 'no-script',
      reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage();
    const errs = [];
    page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    page.on('pageerror', (e) => errs.push(String(e)));
    await page.goto(base);
    if (mode !== 'no-script') {
      await page.waitForFunction(() => window.__mf?.done, null,
        { timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(800);
    }
    const st = await page.evaluate(() => { const e = document
      .querySelector('[data-mf-block]'); return { state: e.dataset.mfState
      ?? null, why: e.dataset.mfWhy ?? null, canvases: e
      .querySelectorAll('canvas').length, img: !!e.querySelector('img') }; });
    let moved = null, still = null;
    if (mode === 'normal') {
      const box = await page.locator('[data-mf-block]').boundingBox();
      await page.mouse.move(box.x + 5, box.y + 5);
      await page.waitForTimeout(500);
      const a = await page.evaluate(GRAB);
      await page.waitForTimeout(700);
      still = diff(a, await page.evaluate(GRAB));
      await page.mouse.move(box.x + box.width - 5, box.y + box.height - 5);
      await page.waitForTimeout(700);
      moved = diff(a, await page.evaluate(GRAB));
    }
    await page.screenshot({ path: path.join(out, `${w}-${mode}.png`) });
    say(`${w} px ${mode}: console errors ${errs.length}${errs.length
      ? ` ${JSON.stringify(errs).slice(0, 200)}` : ''}; state ${st.state}`
      + `${st.why ? ` (${st.why})` : ''}; canvases ${st.canvases}; plain `
      + `<img> kept ${st.img}${moved === null ? '' : `; pointer corner to `
      + `corner moved the picture by ${moved.toFixed(4)} (pointer still: ${
        still.toFixed(4)}; 0..1)`}`);
    await ctx.close();
  }
}
await b.close(); srv.close();
