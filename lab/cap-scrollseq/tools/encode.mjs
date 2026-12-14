// Encode raw PNG frames to AVIF/WebP sets, stills and film clips.
// node tools/encode.mjs [frames|video|stills] [name]  (default: all)
// A name (desk, phone) limits the work to matching sets and clips.
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import os from 'node:os';

const OUT = 'public/seq';
const ONLY = process.argv[3] || '';
const keep = (s) => s.includes(ONLY);
// name, source set, output width (height follows the source ratio)
const SETS = [['desk-l', 'desk', 1440], ['desk-s', 'desk', 720],
  ['phone', 'phone', 450]];
const AVIF = ['-c:v', 'libaom-av1', '-crf', '28', '-cpu-used', '6',
  '-still-picture', '1'];
const WEBP = ['-c:v', 'libwebp', '-quality', '84', '-compression_level', '6'];

function run(args) {
  return new Promise((res, rej) => {
    const p = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y',
      ...args], { stdio: 'inherit' });
    p.on('exit', (c) => (c ? rej(new Error(args.join(' '))) : res()));
  });
}

async function pool(jobs, size = Math.max(2, os.cpus().length)) {
  const q = [...jobs];
  await Promise.all(Array.from({ length: size }, async () => {
    while (q.length) await q.shift()();
  }));
}

const scale = (w) => ['-vf', `scale=${w}:-2:flags=lanczos`];

async function frames() {
  const jobs = [];
  for (const [name, src, w] of SETS.filter(([n]) => keep(n))) {
    fs.mkdirSync(`${OUT}/${name}`, { recursive: true });
    for (const f of fs.readdirSync(`raw/${src}`)) {
      const id = f.replace('.png', '');
      const inp = ['-i', `raw/${src}/${f}`, ...scale(w)];
      jobs.push(() => run([...inp, ...AVIF, `${OUT}/${name}/${id}.avif`]));
      jobs.push(() => run([...inp, ...WEBP, `${OUT}/${name}/${id}.webp`]));
    }
  }
  await pool(jobs);
}

async function stills() {
  fs.mkdirSync(`${OUT}/still`, { recursive: true });
  const STILL = [['desk', 1440], ['phone', 450]];
  for (const [set, w] of STILL.filter(([n]) => keep(n))) {
    for (const i of [0, 100, 149]) {
      const k = set === 'phone' ? Math.round(i * 59 / 149) : i;
      const id = String(k).padStart(3, '0');
      await run(['-i', `raw/${set}/f${id}.png`, ...scale(w), ...WEBP,
        `${OUT}/still/${set}-${i}.webp`]);
    }
  }
}

// All-intra (every frame a keyframe) vs normal GOP, per container.
async function video() {
  const src = (set) => ['-framerate', '30', '-i', `raw/${set}/f%03d.png`];
  const vp9 = ['-c:v', 'libvpx-vp9', '-crf', '30', '-b:v', '0',
    '-pix_fmt', 'yuv420p', '-row-mt', '1'];
  const h264 = ['-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p',
    '-preset', 'slow', '-movflags', '+faststart'];
  const jobs = [
    [src('desk'), vp9, '-g', '1', 'film-desk-intra.webm'],
    [src('desk'), vp9, '-g', '60', 'film-desk-gop.webm'],
    [src('desk'), h264, '-g', '1', 'film-desk-intra.mp4'],
    [src('desk'), h264, '-g', '60', 'film-desk-gop.mp4'],
    [src('phone'), vp9, '-g', '1', 'film-phone-intra.webm'],
    [src('phone'), h264, '-g', '1', 'film-phone-intra.mp4'],
  ];
  fs.mkdirSync(`${OUT}/film`, { recursive: true });
  const todo = jobs.filter((j) => keep(j[4]));
  await pool(todo.map(([i, c, g, gv, out]) => () =>
    run([...i, ...c, g, gv, `${OUT}/film/${out}`])), 2);
}

const want = process.argv[2];
if (!want || want === 'frames') await frames();
if (!want || want === 'stills') await stills();
if (!want || want === 'video') await video();
