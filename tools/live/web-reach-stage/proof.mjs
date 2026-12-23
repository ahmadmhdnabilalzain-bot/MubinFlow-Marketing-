// Live proof of the stage adapters (W-REACH-ADAPTERS, group stage):
// two pages built by the assembler, one order picture, opened in
// headless Chromium at 390 and 1440 px (the R2 measurer), then the
// page-parameter blocks read in the page. Numbers only; no look is
// judged here (4tr). Run:
//   node --import tsx tools/live/web-reach-stage/proof.mjs <out-dir>
import { emptyDir } from '../empty-dir.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from '../../lib/web-assemble.mjs';
import { standInPicture } from '../web-assemble/seed.mjs';
import { measure } from '../web-assemble/measure.mjs';

const out = path.resolve(process.argv[2] ?? 'lab/reach/stage/proof');
emptyDir(out);
fs.mkdirSync(path.join(out, 'order'), { recursive: true });
const say = (s) => process.stdout.write(`${s}\n`);
const picture = await standInPicture(out);
const FILES = ['media/shop.png'];
const IMG = '<img class="pic" src="media/shop.png" alt="A copper bean">';
const CSS = '<style>body{margin:0;font:16px system-ui;background:#f2e8dc}'
  + '.pic{display:block;width:100%;height:auto}'
  + '.b{position:relative;min-height:120px;margin:0 0 16px}'
  + '.vis{opacity:var(--mf-amount,1);transform:translateY(calc('
  + '(1 - var(--mf-amount,1)) * 24px))}'
  + '.knob{width:calc(var(--mf-v-glow,.5) * 100%);height:8px;'
  + 'background:#c9803a}</style>';
const pic = (id, props = '') => `<div class="b" data-mf-block="${id}"${
  props ? ` data-mf-props='${props}'` : ''}>${IMG}<p>${id}: the order's `
  + 'own picture, read without script.</p></div>';
const text = (id, props, inner) => `<div class="b" data-mf-block="${id}" `
  + `data-mf-props='${props}'>${inner}</div>`;
const doc = (...m) => `<!doctype html>\n<html lang="en" dir="ltr"><head>`
  + `<meta charset="utf-8"><meta name="viewport" content="width=device-width`
  + `,initial-scale=1"><title>Stage proof</title>${CSS}</head><body>`
  + `<h1>Marsa Roasters</h1>${m.join('\n')}</body></html>`;
const EV = '{"specs":[{"kind":"scrollInView","param":"amount","from":0,'
  + '"to":1,"duration":400}]}';
const VARS = '{"variables":[{"name":"glow","kind":"number","min":0,'
  + '"max":1,"default":0.5}]}';
const PAGES = { 'stage-a': [pic('cloth-layer'), pic('depth-relight'),
  pic('sdf-solid', '{"material":"glass","shape":"gem"}'),
  pic('blur-lens-effects', '{"effect":"bloom"}'),
  pic('distort-effects', '{"effect":"distort-swirl"}'),
  pic('distort-feedback')],
'stage-b': [text('env-scene', '{"family":"coast","time":"dusk"}',
  '<h2>Dubai coast</h2><p>A coast at dusk behind this text.</p>'),
text('scene-events', EV, '<div class="vis"><h2>Appears on scroll</h2>'
  + '<p>This block fades in as it enters the screen.</p></div>'),
text('scene-variables', VARS, '<div class="knob"></div><input '
  + 'type="range" data-mf-set="glow" min="0" max="1" step="0.1" '
  + 'value="0.5"><p>Glow control.</p>'),
'<div style="height:1400px">spacer</div>'] };

const req = createRequire(path.resolve('packages/site-runtime/package.json'));
const { chromium } = req('playwright-core');
const { findChromium } = await import(
  '../../../packages/site-look/src/chromium.ts');

/** Per canvas: share of non-blank sampled pixels, and whether it
 * changed between two reads 700 ms apart (the frames are really drawn). */
const GRAB = () => [...document.querySelectorAll('[data-mf-block] canvas')]
  .map((c) => { const t = document.createElement('canvas');
    t.width = 24; t.height = 24;
    const x = t.getContext('2d'); x.drawImage(c, 0, 0, 24, 24);
    const px = Array.from(x.getImageData(0, 0, 24, 24).data);
    const img = c.closest('[data-mf-block]').querySelector('img');
    let off = -1;
    if (img) { x.drawImage(img, 0, 0, 24, 24);
      const q = x.getImageData(0, 0, 24, 24).data;
      off = px.reduce((n, v, k) => n + Math.abs(v - q[k]), 0); }
    return { px, off }; });
async function paint(page, label, say) {
  const a = await page.evaluate(GRAB);
  await page.waitForTimeout(700);
  const b = await page.evaluate(GRAB);
  const ids = await page.evaluate(() => [...document.querySelectorAll(
    '[data-mf-block] canvas')].map((c) => c.closest('[data-mf-block]')
    .dataset.mfBlock));
  a.forEach(({ px, off }, i) => { const lit = px.filter((v, k) => k % 4
    === 3 && v > 0).length; const d = px.reduce((n, v, k) => n + Math.abs(
    v - b[i].px[k]), 0);
  say(`  ${label} ${ids[i]}: drawn pixels ${lit}/576, change in 700 ms `
    + `${d}, differs from the plain picture by ${off}`); });
}

async function probe(dir, w, reduced) {
  const http = await import('node:http');
  const srv = http.createServer((q, r) => { const f = path.join(dir,
    q.url === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0]));
  if (!fs.existsSync(f)) return r.writeHead(404).end();
  const t = { '.html': 'text/html', '.js': 'text/javascript',
    '.png': 'image/png' }[path.extname(f)];
  r.writeHead(200, { 'content-type': t }).end(fs.readFileSync(f)); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const b = await chromium.launch({ executablePath: await findChromium() });
  const ctx = await b.newContext({ viewport: { width: w, height: 900 },
    reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  await page.waitForFunction(() => window.__mf?.done);
  if (!process.env.NOPAINT) await paint(page, `${w}px ${reduced
    ? 'reduced' : 'normal'}`, say);
  const css = (sel, v) => page.evaluate(([s, n]) => getComputedStyle(
    document.querySelector(s)).getPropertyValue(n), [sel, v]);
  const rows = { reduced, w };
  if (!dir.endsWith('stage-b')) {
    await b.close(); srv.close();
    return rows;
  }
  rows.amountTop = await css('[data-mf-block="scene-events"]', '--mf-amount');
  await page.evaluate(() => document.querySelector(
    '[data-mf-block="scene-events"]').scrollIntoView());
  await page.waitForTimeout(800);
  rows.amountSeen = await css('[data-mf-block="scene-events"]',
    '--mf-amount');
  rows.glowBefore = await css('[data-mf-block="scene-variables"]',
    '--mf-v-glow');
  await page.fill('input[data-mf-set="glow"]', '0.9');
  rows.glowAfter = await css('[data-mf-block="scene-variables"]',
    '--mf-v-glow');
  await b.close(); srv.close();
  return rows;
}

for (const [name, mounts] of Object.entries(PAGES)) {
  const dir = path.join(out, name);
  fs.mkdirSync(path.join(dir, 'media'), { recursive: true });
  fs.copyFileSync(picture, path.join(dir, 'media/shop.png'));
  const r = await assemble(doc(...mounts), { dir, files: FILES });
  if (!r.ok) {
    say(`${name}: REFUSED ${JSON.stringify(r.faults)}`); process.exit(1);
  }
  fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  say(`\n===== ${name}: ${r.blocks.join(', ')}`);
  say(`runtime ${r.runtime.bytes} bytes, gzip ${r.runtime.gzip}, `
    + `declared ${r.declared}`);
  await measure(dir, path.join(out, 'shots', name), say);
}
say('\n===== canvases and page parameters read in the page');
for (const n of ['stage-a', 'stage-b']) {
  for (const w of [390, 1440]) for (const red of [false, true]) {
    const r = await probe(path.join(out, n), w, red);
    if (n === 'stage-b') say(JSON.stringify(r));
  }
}
