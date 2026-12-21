// Free local proof of unit parity-mockup-still: three recipes (a box,
// a bag, a phone) from one stand-in shop picture through the order's
// own build step, rendered in headless Chromium (software WebGL).
//   node --import tsx tools/live/parity-mockup-still.mjs [out-dir]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { assemble } from '../lib/web-assemble.mjs';

const keep = process.argv[2];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pms-'));
fs.mkdirSync(path.join(dir, 'assets'));
const src = path.join(dir, 'assets/shop.png');
// Stand-in shop picture: 640 x 480 test pattern (no client picture).
spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
  'testsrc2=size=640x480:rate=1', '-frames:v', '1', src]);
const grey = (f) => spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-vf',
  'scale=200:250', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'],
{ maxBuffer: 1 << 27 }).stdout;
const diff = (a, b) => { let s = 0; const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) s += Math.abs(a[i] - b[i]);
  return s / n / 255; };
const page = (recipe, pose) => `<!doctype html><html lang="en" dir="ltr">`
  + `<head><title>T</title></head><body><h1>Hi</h1><div data-mf-block=`
  + `"mockup-still" data-mf-props='${JSON.stringify({ recipe,
    design: 'assets/shop.png', pose, frame: '4:5', longEdge: 800 })}'>`
  + '<p>Our spice souk, Deira, on three mockups.</p></div></body></html>';
const files = ['assets/shop.png'];
console.log(`source: ${fs.statSync(src).size} bytes, 640x480 PNG`);
const grids = {};
for (const [recipe, pose] of [['cube-box', 'hero'], ['tote-bag', 'hero'],
  ['device', 'standing'], ['cube-box', 'front']]) {
  const t0 = Date.now();
  const r = await assemble(page(recipe, pose), { dir, files });
  const png = r.baked?.[0]?.files[0];
  if (!r.ok) { console.log(`${recipe}/${pose}: FAULT ${r.faults}`); continue; }
  const out = path.join(dir, png);
  const p = JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-show_entries',
    'stream=codec_name,width,height', '-of', 'json', out]).stdout)
    .streams[0];
  const g = grey(out);
  grids[`${recipe}/${pose}`] = g;
  console.log(`${recipe}/${pose}: ok=${r.ok} ${p.codec_name} ${p.width}x`
    + `${p.height} ${fs.statSync(out).size} bytes, ${Date.now() - t0} ms, `
    + `<img alt> kept=${/alt="Our spice souk/.test(r.html)}`);
  if (keep) {
    fs.mkdirSync(keep, { recursive: true });
    fs.copyFileSync(out, path.join(keep, `${recipe}-${pose}.png`));
  }
}
const k = Object.keys(grids);
for (let i = 1; i < k.length; i++) {
  console.log(`mean pixel difference ${k[0]} vs ${k[i]}: `
    + diff(grids[k[0]], grids[k[i]]).toFixed(4));
}
