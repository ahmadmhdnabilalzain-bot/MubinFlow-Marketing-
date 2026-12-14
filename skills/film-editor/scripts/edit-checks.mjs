#!/usr/bin/env node
// Four checks an editor makes before a hand-over or a lock.
//   tc     <frames> <fps> [--df]      frames to timecode
//   frames <hh:mm:ss:ff|;ff> <fps>    timecode to frames (; means drop)
//   asl    <duration-s> <cut-s>...    shot lengths from cut times
//   levels <8|10|12|16> [value]       legal ranges, EBU R 103 table 1
//   sync   <a.raw> <b.raw> [rate]     offset of b against a, ms
// sync reads raw signed 16-bit little-endian mono PCM files.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const DF_RATES = { '29.97': 30, '59.94': 60 };
const nominal = (fps) => {
  const k = String(Number(fps));
  return DF_RATES[k] || Math.round(Number(fps));
};

// Drop frame skips frame numbers (not frames) 00 and 01 of every minute
// except each tenth minute (2 per minute at 29.97, 4 at 59.94).
function dropCount(fps) {
  const nom = nominal(fps);
  if (!DF_RATES[String(Number(fps))]) {
    throw new Error('drop frame needs 29.97 or 59.94');
  }
  return nom / 15;
}

const pad = (n) => String(n).padStart(2, '0');

export function toTimecode(frames, fps, df = false) {
  if (!Number.isInteger(frames) || frames < 0) throw new Error('bad frames');
  const nom = nominal(fps);
  let n = frames;
  if (df) {
    const d = dropCount(fps);
    const per10 = nom * 600 - d * 9;
    const per1 = nom * 60 - d;
    const blocks = Math.floor(n / per10);
    const rest = n % per10;
    n += d * 9 * blocks;
    if (rest >= d) n += d * Math.floor((rest - d) / per1);
  }
  const ff = n % nom;
  const s = Math.floor(n / nom) % 60;
  const m = Math.floor(n / (nom * 60)) % 60;
  const h = Math.floor(n / (nom * 3600));
  const sep = df ? ';' : ':';
  return `${pad(h)}:${pad(m)}:${pad(s)}${sep}${pad(ff)}`;
}

export function toFrames(tc, fps) {
  const m = /^(\d+):(\d\d):(\d\d)([:;])(\d\d)$/.exec(tc);
  if (!m) throw new Error(`bad timecode: ${tc}`);
  const [h, mi, s, ff] = [m[1], m[2], m[3], m[5]].map(Number);
  const nom = nominal(fps);
  if (ff >= nom) throw new Error('frame field too large');
  const total = ((h * 60 + mi) * 60 + s) * nom + ff;
  if (m[4] !== ';') return total;
  const d = dropCount(fps);
  const mins = h * 60 + mi;
  if (mi % 10 !== 0 && s === 0 && ff < d) throw new Error('dropped number');
  return total - d * (mins - Math.floor(mins / 10));
}

export function asl(duration, cuts) {
  const t = [0, ...cuts, duration];
  for (let i = 1; i < t.length; i++) {
    if (!(t[i] > t[i - 1])) throw new Error('cuts must rise inside duration');
  }
  const len = t.slice(1).map((v, i) => v - t[i]);
  const sorted = [...len].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  const median = sorted.length % 2 ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
  const r = (v) => Math.round(v * 1000) / 1000;
  return { shots: len.length, asl: r(duration / len.length),
    median: r(median), shortest: r(sorted[0]),
    longest: r(sorted[sorted.length - 1]) };
}

const TABLE = { 8: [16, 235, 5, 246, 1, 254], 10: [64, 940, 20, 984, 4, 1019],
  12: [256, 3760, 80, 3936, 16, 4079],
  16: [4096, 60160, 1280, 62976, 256, 65279] };

export function levels(bits, value) {
  const r = TABLE[bits];
  if (!r) throw new Error('bits must be 8, 10, 12 or 16');
  const out = { nominal: [r[0], r[1]], preferred: [r[2], r[3]],
    total: [r[4], r[5]] };
  if (value !== undefined) {
    if (value < r[4] || value > r[5]) out.class = 'outside total';
    else if (value < r[2] || value > r[3]) out.class = 'gamut error';
    else if (value < r[0] || value > r[1]) out.class = 'tolerated';
    else out.class = 'nominal';
  }
  return out;
}

const env = (x, step) => {
  const n = Math.floor(x.length / step);
  return Float64Array.from({ length: n }, (_, i) => {
    let a = 0;
    for (let j = 0; j < step; j++) a += Math.abs(x[i * step + j]);
    return a / step;
  });
};

// Offset in ms to apply to b so it lines up with a (positive: b is
// early, push it later). Envelope at 1 ms steps, lag window 5 s.
export function sync(a, b, rate = 8000) {
  const step = Math.round(rate / 1000);
  const [ea, eb] = [env(a, step), env(b, step)];
  const win = Math.min(5000, Math.min(ea.length, eb.length) - 1);
  let best = 0;
  let bestLag = 0;
  for (let lag = -win; lag <= win; lag++) {
    let s = 0;
    for (let i = Math.max(0, -lag); i < eb.length && i + lag < ea.length;
      i++) s += eb[i] * ea[i + lag];
    if (s > best) { best = s; bestLag = lag; }
  }
  return { offsetMs: bestLag };
}

const pcm = (p) => {
  const buf = fs.readFileSync(p);
  return new Int16Array(buf.buffer, buf.byteOffset, buf.length >> 1);
};

export function run(argv) {
  const [cmd, ...rest] = argv;
  const df = rest.includes('--df');
  const args = rest.filter((x) => x !== '--df');
  if (cmd === 'tc') return { tc: toTimecode(Number(args[0]), args[1], df) };
  if (cmd === 'frames') return { frames: toFrames(args[0], args[1]) };
  if (cmd === 'asl') {
    return asl(Number(args[0]), args.slice(1).map(Number));
  }
  if (cmd === 'levels') {
    return levels(Number(args[0]), args[1] && Number(args[1]));
  }
  if (cmd === 'sync') return sync(pcm(args[0]), pcm(args[1]), Number(args[2]
    || 8000));
  throw new Error('commands: tc frames asl levels sync');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { console.log(JSON.stringify(run(process.argv.slice(2)), null, 2)); }
  catch (e) { console.error(e.message); process.exit(1); }
}
