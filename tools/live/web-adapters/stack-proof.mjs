// Free proof of the stack layers (U9): one order page with a blur over
// an sdf-solid scene layer and a bloom over a 2 s local clip, each beside
// the same layer with no effect. Real Chromium (software WebGL2); prints
// numbers only: how far each frame is from its source, and from the
// frame a moment later. Run: node tools/live/web-adapters/stack-proof.mjs
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { assemble } from '../../lib/web-assemble.mjs';
import { page } from './markup-page.mjs';

const CLIP = 'assets/roast.webm';
const m = (layers, inner) => `<div data-mf-block="layer-stack" `
  + `data-mf-props='${JSON.stringify({ width: 480, height: 270, layers })}' `
  + `style="max-width:480px">${inner}</div>`;
const ground = { id: 'g', kind: 'solid', colour: '#10151c' };
const solid = { id: 's', kind: 'scene', scene: 'sdf-solid', shape: 'gem',
  material: 'glass' };
const clip = { id: 'v', kind: 'video' };
const cap = '<p>The Thursday roast</p>';
const vid = `<video src="${CLIP}" muted loop></video>${cap}`;
const mounts = [
  m([ground, { ...solid, effect: 'gaussian-blur' }], cap),
  m([ground, solid], cap),
  m([ground, { ...clip, effect: 'bloom' }], vid),
  m([ground, clip], vid),
];
const NAMES = ['solid+blur', 'solid', 'clip+bloom', 'clip'];

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stack-proof-'));
fs.mkdirSync(path.join(dir, 'assets'));
spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
  'testsrc2=s=320x180:r=15:d=2', '-c:v', 'libvpx', '-b:v', '300k',
  path.join(dir, CLIP)], { stdio: 'inherit' });
const r = await assemble(page(mounts), { dir, files: [CLIP] });
if (!r.ok) { console.log('REFUSED:', r.faults.join(' | ')); process.exit(1); }
fs.writeFileSync(path.join(dir, 'index.html'), r.html);

const srv = http.createServer((q, s) => {
  if (q.url === '/favicon.ico') return s.writeHead(204).end();
  const f = path.join(dir, q.url === '/' ? 'index.html' : q.url.slice(1));
  if (!fs.existsSync(f)) return s.writeHead(404).end();
  const buf = fs.readFileSync(f);
  const type = f.endsWith('.js') ? 'text/javascript'
    : f.endsWith('.webm') ? 'video/webm' : 'text/html';
  const range = /bytes=(\d*)-(\d*)/.exec(q.headers.range ?? '');
  if (!range) return s.writeHead(200, { 'content-type': type,
    'accept-ranges': 'bytes' }).end(buf);
  const a = Number(range[1] || 0), b = Number(range[2] || buf.length - 1);
  s.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes',
    'content-range': `bytes ${a}-${b}/${buf.length}` })
    .end(buf.subarray(a, b + 1));
});
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const { findChromium } = await import(
  '../../../packages/site-look/src/chromium.ts');
const req = createRequire(path.resolve('packages/site-runtime/package.json'));
const b = await req('playwright-core').chromium.launch({
  executablePath: await findChromium(), args: ['--use-gl=angle',
    '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const out = [];
const diff = (u, v) => { let n = 0;
  for (let i = 0; i < u.length; i += 4) n += Math.abs(u[i] - v[i])
    + Math.abs(u[i + 1] - v[i + 1]) + Math.abs(u[i + 2] - v[i + 2]);
  return Math.round(n / (u.length / 4) * 100) / 100; };
async function visit(w, reduced) {
  const p = await b.newPage({ viewport: { width: w, height: 1600 },
    reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const errs = [];
  p.on('console', (e) => e.type() === 'error' && errs.push(e.text()));
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/`);
  await p.waitForFunction(() => window.__mf?.done, null,
    { timeout: 30000 });
  await p.waitForTimeout(600);
  const grab = () => p.evaluate(() => [...document.querySelectorAll(
    '[data-mf-block] canvas')].map((c) => {
    const k = document.createElement('canvas');
    k.width = c.width; k.height = c.height;
    const x = k.getContext('2d'); x.drawImage(c, 0, 0);
    return Array.from(x.getImageData(0, 0, k.width, k.height).data);
  }));
  const a = await grab();
  await p.waitForTimeout(700);
  const z = await grab();
  const mf = await p.evaluate(() => window.__mf);
  const states = await p.evaluate(() => [...document.querySelectorAll(
    '[data-mf-block]')].map((h) => h.getAttribute('data-mf-state')));
  out.push(`${w} px, ${reduced ? 'reduced motion' : 'motion'}: mounted `
    + `${mf.mounted} of ${mf.total}, console errors ${errs.length}`
    + `${errs.length ? ' ' + errs[0] : ''}; states ${states.join(', ')}`);
  out.push(`  solid+blur vs solid: ${diff(a[0], a[1])}; clip+bloom vs `
    + `clip: ${diff(a[2], a[3])}`);
  out.push(`  moved over 0.7 s: solid ${diff(a[1], z[1])}, clip `
    + `${diff(a[3], z[3])}, bloomed clip ${diff(a[2], z[2])}`);
  await p.close();
}
try {
  out.push('mean colour distance per pixel, 0 (same) to 765; sources are '
    + 'the same layers with no effect; names: ' + NAMES.join(', '));
  for (const w of [390, 1440]) {
    await visit(w, true);
    await visit(w, false);
  }
} finally { await b.close(); srv.close(); }
console.log(out.join('\n'));
