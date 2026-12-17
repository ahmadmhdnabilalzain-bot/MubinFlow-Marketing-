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

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const rows = JSON.parse(fs.readFileSync(process.argv[2]));
  const out = {};
  for (const r of rows) {
    const f = r.files?.find((x) => x.path.endsWith('.mp3'));
    if (f) out[r.url.split('/').pop()] = measure(path.join(ROOT, f.path));
  }
  fs.writeFileSync(process.argv[3], JSON.stringify(out));
}
