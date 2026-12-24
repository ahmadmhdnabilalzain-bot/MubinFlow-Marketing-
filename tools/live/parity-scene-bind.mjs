// Free local proof of unit parity-scene-bind (T33b, T34b): colour
// variables, variants, a clock and the microphone toggle bound to a
// shader; mouse move, stages, breakpoints and scrub as page parameters.
// Built through the order's own assemble(), opened in headless Chromium
// (software GL, a fake microphone). Numbers only; nothing is judged.
//   node --import tsx tools/live/parity-scene-bind.mjs
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from '../lib/web-assemble.mjs';

// a real photograph under the ripples: nothing is drawn in code
const PIC = 'skills/web-developer/templates/cap-camera-starter'
  + '/public/models/brass_vase_03'
  + '/textures/brass_vase_03_diff_1k.jpg';
const IMG = '<img src="shop.jpg" alt="Brass vase" width="100%">';
const j = (o) => JSON.stringify(o);
const mount = (id, props, inner, style = '') => `<div data-mf-block="${id}"`
  + ` data-mf-props='${j(props)}' style="${style}">${inner}</div>`;
const page = (...m) => '<!doctype html>\n<html lang="en" dir="ltr"><head>'
  + '<meta charset="utf-8"><meta name="viewport" content="width=device-width'
  + ',initial-scale=1"><title>Scene bind</title></head><body style="margin:0">'
  + `<h1>Marsa Roasters</h1>${m.join('\n')}</body></html>`;
const VARS = [{ name: 'tint', kind: 'colour', colour: '#d9822b' },
  { name: 'glow', kind: 'number', min: 0.2, max: 1.6, default: 0.6 }];
const A = page(
  mount('shader-ripples', { shader: 'pond-rings', speed: 0 },
    `${IMG}<p>Hero</p>`,
    'height:240px;width:100%'),
  mount('scene-variables', { variables: VARS, drives: 'shader-ripples',
    map: [{ variable: 'tint', setting: 'colour1' },
      { variable: 'glow', setting: 'intensity' }],
    variants: [{ name: 'night', set: [{ variable: 'tint', value: '#1b3a8a' },
      { variable: 'glow', value: '1.5' }] }],
    source: 'clock', sourceVariable: 'glow', period: 2 },
  '<button type="button" data-mf-variant="night">Night</button>'));
const AUDIO = page(mount('scene-variables', { variables: VARS,
  source: 'audio', sourceVariable: 'glow' },
'<button type="button" data-mf-audio>Sound</button>'));
const base = { param: 'x', from: 0, to: 100, duration: 300 };
const E = page(mount('scene-events', { specs: [
  { ...base, kind: 'mouseMove', param: 'mx', axis: 'x', smoothMs: 40 },
  { ...base, kind: 'stages', param: 'st', from: 0, steps: [
    { name: 'up', at: 0, duration: 300, to: 100 },
    { name: 'down', at: 700, duration: 300, to: 20 }] },
  { ...base, kind: 'breakpoints', param: 'bp', from: 1, rules: [
    { name: 'wide', minWidth: 900, value: 5 }] },
  { ...base, kind: 'scrub', param: 'sc', frames: 11, smoothMs: 40 }] },
'<p>Move over me.</p>', 'height:300px;width:100%'));

const serve = (dir) => new Promise((ok) => {
  const s = http.createServer((q, res) => {
    const p = (q.url ?? '/').split('?')[0];
    if (p === '/favicon.ico') return res.writeHead(204).end();
    const f = path.join(dir, p === '/' ? 'index.html' : p);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory())
      return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': f.endsWith('.js')
      ? 'text/javascript' : 'text/html' }).end(fs.readFileSync(f));
  });
  s.listen(0, '127.0.0.1', () => ok(s));
});
const built = {};
for (const [k, html] of Object.entries({ A, AUDIO, E })) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `psb-${k}-`));
  fs.copyFileSync(PIC, path.join(dir, 'shop.jpg'));
  const r = await assemble(html, { dir, files: ['shop.jpg'] });
  console.log(`assembled ${k}: ok=${r.ok}; blocks: ${r.blocks?.join(', ')}`);
  if (!r.ok) { console.log(JSON.stringify(r.faults)); process.exit(1); }
  fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  built[k] = await serve(dir);
}
const req = createRequire(path.resolve('packages/site-runtime/package.json'));
const { chromium } = req('playwright-core');
const { findChromium } = await import(
  '../../packages/site-look/src/chromium.ts');
const browser = await chromium.launch({ executablePath: await findChromium(),
  args: ['--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
    '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
    '--autoplay-policy=no-user-gesture-required'] });
const url = (k) => `http://127.0.0.1:${built[k].address().port}/`;
const line = (s, o) => console.log(`${s}: ${j(o)}`);
const open = async (k, o) => {
  const ctx = await browser.newContext(o);
  await ctx.grantPermissions(['microphone']);
  const pg = await ctx.newPage();
  pg.errors = [];
  pg.on('console', (m) => {
    if (m.type() === 'error') pg.errors.push(m.text());
  });
  pg.on('pageerror', (e) => pg.errors.push(String(e)));
  await pg.goto(url(k));
  await pg.waitForFunction(() => window.__mf?.done, null, { timeout: 15000 });
  return pg;
};
const SIG = () => {
  const c = document.querySelector('[data-mf-block="shader-ripples"] canvas');
  const t = document.createElement('canvas'); t.width = t.height = 16;
  const x = t.getContext('2d'); x.drawImage(c, 0, 0, 16, 16);
  const d = x.getImageData(0, 0, 16, 16).data; const s = [0, 0, 0];
  for (let i = 0; i < d.length; i += 4)
    for (let k = 0; k < 3; k++) s[k] += d[i + k];
  return s.map((v) => Math.round(v / 256));
};
const VAR = (n) => [(k) => document.querySelector(
  '[data-mf-block="scene-variables"]').style.getPropertyValue(`--mf-v-${k}`),
n];
const diff = (a, b) => a.reduce((n, v, i) => n + Math.abs(v - b[i]), 0);

for (const [w, mode] of [[390, 'normal'], [1440, 'normal'],
  [390, 'reduced-motion'], [1440, 'reduced-motion']]) {
  const reduced = mode === 'reduced-motion';
  const o = { viewport: { width: w, height: 800 },
    reducedMotion: reduced ? 'reduce' : 'no-preference' };
  const a = await open('A', o);
  await a.waitForTimeout(300);
  const s0 = await a.evaluate(SIG), g0 = await a.evaluate(...VAR('glow'));
  await a.waitForTimeout(700);
  const g1 = await a.evaluate(...VAR('glow'));
  await a.click('[data-mf-variant="night"]');
  await a.waitForTimeout(400);
  const s1 = await a.evaluate(SIG);
  line(`${w}px ${mode} shader+variables`, { consoleErrors: a.errors.length,
    errors: a.errors.slice(0, 2), frameBefore: s0, frameAfterNight: s1,
    colourFramesDiffer: diff(s0, s1) > 6,
    tint: await a.evaluate(...VAR('tint')),
    clockMoved: g0 !== g1, glowSamples: [g0, g1] });
  await a.context().close();

  const m = await open('AUDIO', o);
  const before = await m.evaluate(() => ({
    pressed: document.querySelector('[data-mf-audio]')
      .getAttribute('aria-pressed'),
    disabled: document.querySelector('[data-mf-audio]').disabled }));
  const g = [await m.evaluate(...VAR('glow'))];
  if (!before.disabled) {
    await m.click('[data-mf-audio]');
    await m.waitForTimeout(1200);
    g.push(await m.evaluate(...VAR('glow')));
    await m.waitForTimeout(600);
    g.push(await m.evaluate(...VAR('glow')));
  }
  line(`${w}px ${mode} microphone toggle`, { consoleErrors: m.errors.length,
    before, glow: g, pressedAfter: await m.evaluate(() => document
      .querySelector('[data-mf-audio]').getAttribute('aria-pressed')) });
  await m.context().close();

  const e = await open('E', o);
  const rd = () => e.evaluate(() => Object.fromEntries(['mx', 'st', 'bp', 'sc']
    .map((n) => [n, Number(document.querySelector('[data-mf-block]').style
      .getPropertyValue(`--mf-${n}`))])));
  const rest = await rd();
  await e.waitForTimeout(1300);
  const done = await rd();
  const box = await e.locator('[data-mf-block]').boundingBox();
  await e.mouse.move(box.x + box.width * 0.9, box.y + 40);
  await e.waitForTimeout(500);
  const right = await rd();
  await e.mouse.move(box.x + box.width * 0.1, box.y + 40);
  await e.waitForTimeout(500);
  const left = await rd();
  line(`${w}px ${mode} events`, { consoleErrors: e.errors.length,
    rest, afterStages: done, pointerRight: right, pointerLeft: left });
  await e.context().close();
}
const t = await open('E', { viewport: { width: 390, height: 800 },
  hasTouch: true, isMobile: true });
await t.waitForTimeout(1300);
const box = await t.locator('[data-mf-block]').boundingBox();
await t.touchscreen.tap(box.x + box.width * 0.9, box.y + 40);
await t.waitForTimeout(500);
line('390px touch (ignore rule): a tap does not move mouseMove or scrub',
  await t.evaluate(() => Object.fromEntries(['mx', 'sc'].map((n) =>
    [n, Number(document.querySelector('[data-mf-block]').style
      .getPropertyValue(`--mf-${n}`))]))));
await browser.close(); Object.values(built).forEach((s) => s.close());
