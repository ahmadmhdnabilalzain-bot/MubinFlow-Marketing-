#!/usr/bin/env node
// Measures each saved preview with ffmpeg: length, integrated loudness,
// true peak, and a plain "character" (dark, mid or bright by where the
// energy sits, plus whether it is a held tone or a burst).
//   node lab/w-hx-a/measure.mjs rows.json out.json
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '../..');
const num = (s, re) => { const m = re.exec(s); return m ? +m[1] : null; };

function ff(file, filter) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file,
    '-af', filter, '-f', 'null', '-'], { encoding: 'utf8' });
  return r.stderr;
}

export function level(err) {
  const lufs = num(err, /\n\s*I:\s+(-?[\d.]+) LUFS/);
  const tp = num(err, /Peak:\s+(-?[\d.]+) dBFS/);
  return { lufs, truePeakDb: tp };
}

export function character(low, high) {
  // rms of the whole file vs. rms above 4 kHz, in dB
  if (low == null || high == null) return null;
  const gap = low - high;
  return gap < 12 ? 'bright' : gap < 24 ? 'mid' : 'dark';
}

const rms = (e) => num(e, /Overall[\s\S]*?RMS level dB: (-?[\d.]+)/);

export function measure(file) {
  const dur = spawnSync('ffprobe', ['-v', 'error', '-show_entries',
    'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  const e = ff(file, 'ebur128=peak=true,astats=metadata=0');
  const hi = ff(file, 'highpass=f=4000,astats=metadata=0');
  const all = rms(e);
  const rmsAll = all ?? null;
  const rmsHi = rms(hi);
  return { seconds: Math.round(parseFloat(dur.stdout) * 1000) / 1000,
    ...level(e), rmsDb: rmsAll, character: character(rmsAll, rmsHi) };
}

/** A preview video: length, size, frame rate, bytes. */
export function clip(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height,r_frame_rate:format=duration',
    '-of', 'json', file], { encoding: 'utf8' });
  try {
    const j = JSON.parse(r.stdout);
    const [a, b] = (j.streams[0].r_frame_rate ?? '0/1').split('/');
    return { file: path.basename(file), seconds: Math.round(
      parseFloat(j.format.duration) * 100) / 100,
    width: j.streams[0].width, height: j.streams[0].height,
    fps: Math.round(a / b), bytes: fs.statSync(file).size };
  } catch { return { file: path.basename(file), unreadable: true }; }
}

function one(r) {
  const files = (r.files ?? []).map((f) => path.join(ROOT, f.path));
  const mp3 = files.find((f) => f.endsWith('.mp3'));
  if (mp3) return measure(mp3);
  const vids = files.filter((f) => /\.(mp4|webm)$/.test(f));
  const img = /\.(webp|png|jpe?g|gif)$/;
  const images = files.filter((f) => img.test(f)).length;
  return { clips: vids.map(clip), images,
    glb: files.filter((f) => f.endsWith(".glb")).length };
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const rows = JSON.parse(fs.readFileSync(process.argv[2]));
  const out = fs.existsSync(process.argv[3])
    ? JSON.parse(fs.readFileSync(process.argv[3])) : {};
  for (const r of rows) {
    const k = r.url.split('/').pop();
    if (!out[k] && !r.notSeen) out[k] = one(r);
  }
  fs.writeFileSync(process.argv[3], JSON.stringify(out));
}
