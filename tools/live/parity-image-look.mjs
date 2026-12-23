// Free local proof of unit parity-image-look (T06): five looks on one
// stand-in shop picture through the order's own build step (assemble).
// Numbers only; nothing is judged (4tr).
//   node --import tsx tools/live/parity-image-look.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { assemble } from '../lib/web-assemble.mjs';

const LOOKS = ['halftone-generator', 'image-dithering', 'riso-offset',
  'crt-filter', 'ascii-art-generator'];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pil-'));
fs.mkdirSync(path.join(dir, 'assets'));
const src = path.join(dir, 'assets/shop.png');
// a stand-in shop photograph: a graded, textured 720 x 480 picture
const made = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
  'gradients=s=720x480:d=1:c0=0x3b2a1e:c1=0xe8c9a0:x0=0:y0=0:x1=720:y1=480',
  '-vf', 'noise=alls=18:allf=t,drawbox=x=90:y=80:w=220:h=300:c=0x1a1210@0.8:'
  + 't=fill,drawbox=x=420:y=140:w=200:h=200:c=0xf4efe6@0.7:t=fill',
  '-frames:v', '1', src]);
if (made.status !== 0) { console.log(String(made.stderr)); process.exit(1); }
const px = (f) => spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-f',
  'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 }).stdout;
const differ = (a, b) => { let n = 0;
  for (let i = 0; i < a.length; i += 4) {
    if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++;
  } return n; };
const orig = px(src);
console.log(`source: assets/shop.png ${fs.statSync(src).size} bytes, `
  + `${orig.length / 4} pixels (720 x 480)`);
const out = [];
for (const look of LOOKS) {
  const html = `<!doctype html><html lang="en" dir="ltr"><head><title>T`
    + `</title></head><body><h1>Marsa Roasters</h1><div data-mf-block=`
    + `"image-look" data-mf-props='${JSON.stringify({ look })}'><img `
    + 'src="assets/shop.png" alt="The Marsa Roasters shopfront">'
    + '</div></body></html>';
  const t = Date.now();
  const r = await assemble(html, { dir, files: ['assets/shop.png'] });
  if (!r.ok) { console.log(`${look}: REFUSED ${JSON.stringify(r.faults)}`);
    process.exit(1); }
  const f = r.baked[0].files[0];
  const p = px(path.join(dir, f));
  out.push({ look, p });
  console.log(`${look}: ${f} ${fs.statSync(path.join(dir, f)).size} bytes,`
    + ` ${Date.now() - t} ms, differs from source in ${differ(p, orig)}`
    + ` of ${orig.length / 4} pixels; fallback kept: `
    + `${r.html.includes('<img src="assets/shop.png"')}; script tags: `
    + `${(r.html.match(/<script/g) ?? []).length}`);
}
for (let i = 0; i < out.length; i++) {
  for (let j = i + 1; j < out.length; j++) {
    console.log(`${out[i].look} vs ${out[j].look}: differ in `
      + `${differ(out[i].p, out[j].p)} pixels`);
  }
}
const bad = await assemble('<!doctype html><html lang="en"><head><title>T'
  + '</title></head><body><div data-mf-block="image-look" data-mf-props='
  + '\'{"look":"sepia-wash"}\'><img src="assets/shop.png" alt="x"></div>'
  + '</body></html>', { dir, files: ['assets/shop.png'] });
console.log(`look outside the 84: ok=${bad.ok}; ${bad.faults?.[0]}`);
