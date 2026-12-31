// Live proof of the markup and bake adapters (R2B, LEDGER 4kg, 4vy):
// two stand-in pages for Marsa Roasters (fictional, Dubai) built through
// the assembler and opened in headless Chromium at 390 and 1440 px.
// Page one places every markup block; page two bakes a picture, a clip
// and a device clip from the order's own files (stand-in files made
// here with ffmpeg; no model call, no spend). Run:
//   node --import tsx tools/web-adapters-proof.mjs <out-dir>
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { emptyDir } from './live/empty-dir.mjs';
import { spawnSync } from 'node:child_process';
import zlib from 'node:zlib';
import { assemble } from './lib/web-assemble.mjs';
import { standInPicture } from './live/web-assemble/seed.mjs';
import { BAKE_BLOCKS, BLOCKS, page, PICTURE }
  from './live/web-adapters/markup-page.mjs';
import { measure } from './live/web-adapters/measure-markup.mjs';

const out = emptyDir(process.argv[2] ?? 'lab/reach/adapters-markup');
const say = (s) => process.stdout.write(`${s}\n`);
const ff = (...a) => spawnSync('ffmpeg', ['-v', 'error', '-y', ...a]);

async function build(name, blocks, files, prep) {
  const dir = path.join(out, name);
  fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
  await prep(dir);
  const t0 = Date.now();
  const r = await assemble(page(blocks), { dir, files });
  say(`\n=== ${name}: assembled ${r.ok} in ${Date.now() - t0} ms`);
  if (!r.ok) { say(`FAULTS ${JSON.stringify(r.faults)}`); process.exit(1); }
  fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  const gzip = fs.readdirSync(dir, { recursive: true }).filter((f) => fs
    .statSync(path.join(dir, f)).isFile()).reduce((n, f) => n + zlib
    .gzipSync(fs.readFileSync(path.join(dir, f))).length, 0);
  say(`blocks: ${r.blocks.join(', ')}`);
  if (r.runtime) say(`runtime: ${r.runtime.bytes} bytes, ${r.runtime.gzip} `
    + `gzip, ${r.runtime.hash.slice(0, 22)}...; one script, hashed in CSP`);
  say(`build weight (gzip, every file): ${gzip} bytes`);
  await measure(dir, path.join(out, 'shots', name), say);
}

const pic = async (dir) => {
  const f = await standInPicture(path.join(out, 'tmp'));
  fs.copyFileSync(f, path.join(dir, PICTURE));
  fs.copyFileSync(f, path.join(dir, 'assets', PICTURE));
};
await build('markup', BLOCKS, [PICTURE], pic);
await build('bake', BAKE_BLOCKS, [`assets/${PICTURE}`, 'assets/roast.mp4',
  'assets/app.mp4'], async (dir) => {
  await pic(dir);
  ff('-f', 'lavfi', '-i', 'testsrc2=s=320x240:r=24:d=3', '-pix_fmt',
    'yuv420p', path.join(dir, 'assets/roast.mp4'));
  ff('-f', 'lavfi', '-i', 'testsrc2=s=270x584:r=25:d=3', '-pix_fmt',
    'yuv420p', path.join(dir, 'assets/app.mp4'));
});
