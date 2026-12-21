// Free local proof of unit parity-video-fx-extra: the two later video-fx
// moves through the order's own build step, on a local stand-in clip.
//   node --import tsx tools/live/parity-video-fx-extra.mjs > out.txt
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { assemble } from '../lib/web-assemble.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pvf-'));
fs.mkdirSync(path.join(dir, 'assets'));
const src = path.join(dir, 'assets/shop.mp4');
// Stand-in recording: a bright box crossing a dark frame, 2 s at 12 fps.
spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
  'color=c=0x202428:s=320x180:r=12:d=2', '-f', 'lavfi', '-i',
  'color=c=0xf0c060:s=40x40:r=12:d=2', '-filter_complex',
  "[0][1]overlay=x='t*120':y=70", '-pix_fmt', 'yuv420p', src]);
const grey = (f) => spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-vf',
  'scale=320:180', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'],
{ maxBuffer: 1 << 27 }).stdout;
const diff = (a, b) => { let s = 0; const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) s += Math.abs(a[i] - b[i]);
  return s / n / 255; };
const lit = (buf, frame) => { let n = 0; const o = frame * 320 * 180;
  for (let i = 0; i < 320 * 180; i++) if (buf[o + i] > 90) n++;
  return n; };
const page = (preset) => `<!doctype html><html lang="en" dir="ltr"><head>`
  + `<title>T</title></head><body><h1>Hi</h1><div data-mf-block=`
  + `"video-fx-clip" data-mf-props='${JSON.stringify({ preset,
    input: 'assets/shop.mp4', maxWidth: 320 })}'>`
  + `<p>Our spice souk, Deira.</p></div></body></html>`;
const base = grey(src);
console.log('source: 320x180, 12 fps, 2 s; bright pixels in frame 12:',
  lit(base, 12));
for (const preset of ['motion-blur', 'crt', 'vhs']) {
  const r = await assemble(page(preset), { dir, files: ['assets/shop.mp4'] });
  const mp4 = r.baked?.[0]?.files.find((f) => f.endsWith('.mp4'));
  const out = path.join(dir, mp4);
  const p = JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-count_frames',
    '-select_streams', 'v:0', '-show_entries',
    'stream=codec_name,pix_fmt,nb_read_frames,width,height', '-of', 'json',
    out]).stdout).streams[0];
  const g = grey(out);
  console.log(`${preset}: ok=${r.ok} ${p.codec_name} ${p.pix_fmt} `
    + `${p.width}x${p.height} frames=${p.nb_read_frames} `
    + `mean diff from source=${diff(g, base).toFixed(4)} `
    + `bright pixels in frame 12=${lit(g, 12)}`);
}
