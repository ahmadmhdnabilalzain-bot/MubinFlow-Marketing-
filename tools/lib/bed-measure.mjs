// What code can tell of a music track nobody has listened to: length,
// tempo, loudness, energy over time and the silence at its ends. Free.
import { spawnSync } from 'node:child_process';

const RATE = 8000;
const PARTS = 10;
/** Quieter than this is silence (about -50 dB). */
const FLOOR = 0.003;

const ffmpeg = (args) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args],
    { maxBuffer: 1 << 27 });
  if (r.status !== 0) throw new Error(`ffmpeg: ${String(r.stderr)
    .slice(-300)}`);
  return r;
};

const round = (x) => Math.round(x * 10) / 10;

function level(s) {
  if (!s.length) return null;
  const rms = Math.sqrt(s.reduce((a, v) => a + v * v, 0) / s.length);
  return rms < FLOOR ? null : round(20 * Math.log10(rms));
}

/** { seconds, bpm (null: no clear beat), lufs, energy: dB of each tenth
 * (null: silent), silentStart, silentEnd (seconds) }. */
export async function measureTrack(file) {
  const raw = ffmpeg(['-i', file, '-ac', '1', '-ar', String(RATE), '-f',
    'f32le', '-']).stdout;
  const s = new Float32Array(raw.buffer.slice(raw.byteOffset,
    raw.byteOffset + raw.byteLength));
  const first = s.findIndex((v) => Math.abs(v) >= FLOOR);
  let last = s.length - 1;
  while (last > 0 && Math.abs(s[last]) < FLOOR) last--;
  const size = s.length / PARTS;
  const energy = Array.from({ length: PARTS }, (_x, i) => level(
    s.subarray(Math.floor(i * size), Math.floor((i + 1) * size))));
  const heard = String(ffmpeg(['-i', file, '-af', 'ebur128', '-f', 'null',
    '-']).stderr);
  const lufs = Number([...heard.matchAll(/^\s+I:\s+(-?[\d.]+) LUFS/gm)]
    .at(-1)?.[1]);
  const { readBeats } = await import('./beat-cuts.mjs');
  const beat = await readBeats(file);
  return { seconds: round(s.length / RATE), bpm: beat.grid
    ? round(beat.grid.bpm) : null, lufs, energy,
  silentStart: round(Math.max(0, first) / RATE),
  silentEnd: round((s.length - 1 - last) / RATE) };
}
