// What the film's sound measures: loudness, true peak, silence, clicks,
// and whether each designed hit lands on its frame.
// Run: node --import tsx lab/w-motion-art/sound-report.mjs <work folder>
import '../../tools/lib/ts-load.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const work = process.argv[2];
const film = path.join(work, 'p2.mp4');
const { direction } = JSON.parse(fs.readFileSync(
  path.join(work, 'p2-direction.json'), 'utf8'));
const { cuesOf } = await import(
  '../../packages/studio/src/families/art/cues.ts');

const ff = (args) => spawnSync('ffmpeg', ['-hide_banner', '-nostats',
  ...args], { encoding: 'utf8', maxBuffer: 1 << 28 });
const run = (filter) => ff(['-i', film, '-vn', '-af', filter, '-f', 'null',
  '-']).stderr;
const loud = run('ebur128=peak=true');
const summary = loud.slice(loud.lastIndexOf('Summary:'));
const read = (re) => Number(re.exec(summary)?.[1]);
const silences = [...run('silencedetect=n=-50dB:d=0.2')
  .matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));

const RATE = 48000;
const raw = spawnSync('ffmpeg', ['-v', 'error', '-i', film, '-vn', '-ac', '1',
  '-ar', String(RATE), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }).stdout;
const pcm = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
/** A click: one sample leaping far beyond its neighbours' own steps. */
const clickAt = [];
for (let i = 64; i < pcm.length - 64; i++) {
  const step = Math.abs(pcm[i] - pcm[i - 1]);
  if (step < 0.45) continue;
  let near = 0;
  for (let k = i - 48; k < i + 48; k++) {
    if (Math.abs(k - i) > 2) near += Math.abs(pcm[k] - pcm[k - 1]);
  }
  if (step > 8 * (near / 90)) {
    clickAt.push(Number((i / RATE).toFixed(3)));
    i += 48;
  }
}
const rms = (from, to) => {
  let s = 0;
  const a = Math.max(0, Math.round(from * RATE));
  const b = Math.min(pcm.length, Math.round(to * RATE));
  for (let i = a; i < b; i++) s += pcm[i] ** 2;
  return Math.sqrt(s / Math.max(1, b - a));
};
const hits = cuesOf(direction).filter((c) => ['hit', 'message', 'name',
  'slam', 'button'].includes(c.sfx)).map((c) => {
  const t = c.f / 30;
  return { frame: c.f, sfx: c.sfx, rise: Number((20 * Math.log10(
    (rms(t, t + 0.05) + 1e-6) / (rms(t - 0.06, t - 0.01) + 1e-6)))
    .toFixed(1)) };
});
const report = { loudnessLufs: read(/I:\s+(-?[\d.]+) LUFS/),
  rangeLu: read(/LRA:\s+(-?[\d.]+) LU/),
  truePeakDbfs: read(/Peak:\s+(-?[\d.]+) dBFS/), silencesAt: silences,
  clicks: clickAt.length, clickAt,
  hits };
fs.writeFileSync(path.join(work, 'sound-report.json'),
  `${JSON.stringify(report, null, 1)}\n`);
console.log(JSON.stringify({ ...report, hits: undefined }));
console.log(hits.map((h) => `${h.frame} ${h.sfx} +${h.rise}dB`).join('; '));
