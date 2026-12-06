// Audio measurements on the exported file. Usage:
//   node tools/measure_audio.mjs <file.mp4> [gainDbMusic gainDbSfx]
import {spawnSync} from 'node:child_process';

const ff = (args) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-v',
    'verbose', ...args],
    {encoding: 'utf8', maxBuffer: 1 << 28});
  return r.stderr;
};
const num = (re, s) => { const m = s.match(re); return m ? +m[1] : null; };

export function loudness(file, af = '') {
  const chain = (af ? af + ',' : '') + 'ebur128=peak=true:framelog=verbose';
  const log = ff(['-i', file, '-vn', '-af', chain, '-f', 'null', '-']);
  const tail = log.slice(log.lastIndexOf('Summary:'));
  const shorts = [...log.matchAll(/S:\s*(-?[\d.]+)\s+I:/g)]
    .map((m) => +m[1]).filter((v) => v > -70);
  const moms = [...log.matchAll(/M:\s*(-?[\d.]+)\s+S:/g)]
    .map((m) => +m[1]).filter((v) => v > -70);
  return {
    integrated_lufs: num(/I:\s+(-?[\d.]+) LUFS/, tail),
    true_peak_dbtp: num(/Peak:\s+(-?[\d.]+) dBFS/, tail),
    loudness_range_lu: num(/LRA:\s+(-?[\d.]+) LU/, tail),
    short_term_max_lufs: Math.max(...shorts),
    momentary_max_lufs: Math.max(...moms),
  };
}

export function monoSum(file) {
  const pan = 'pan=stereo|c0=0.5*c0+0.5*c1|c1=0.5*c0+0.5*c1';
  return loudness(file, pan).integrated_lufs;
}

// Decode to float mono-per-channel and measure clipping, silence, jumps.
export function samples(file) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-vn', '-f',
    'f32le', '-ac', '2', '-ar', '48000', '-'],
  {maxBuffer: 1 << 29});
  const a = new Float32Array(r.stdout.buffer, r.stdout.byteOffset,
    r.stdout.length / 4);
  return a;
}

export function clipAndSilence(a) {
  const n = a.length / 2;
  let run = 0, maxRun = 0, peak = 0;
  for (let i = 0; i < a.length; i++) {
    const v = Math.abs(a[i]);
    peak = Math.max(peak, v);
    run = v >= 0.999 ? run + 1 : 0;
    maxRun = Math.max(maxRun, run);
  }
  const floor = 10 ** (-60 / 20);
  let head = 0, tail = 0;
  while (head < n && Math.abs(a[2 * head]) < floor
    && Math.abs(a[2 * head + 1]) < floor) head++;
  while (tail < n && Math.abs(a[2 * (n - 1 - tail)]) < floor
    && Math.abs(a[2 * (n - 1 - tail) + 1]) < floor) tail++;
  return {sample_peak_dbfs: 20 * Math.log10(peak),
    longest_full_scale_run: maxRun, head_silence_s: head / 48000,
    tail_silence_s: tail / 48000, duration_s: n / 48000};
}

// Largest sample-to-sample step within 5 ms of each cut vs the file.
export function cutJumps(a, cuts) {
  const step = (i) => Math.abs(a[2 * i] - a[2 * i - 2]);
  const n = a.length / 2;
  let all = 0;
  for (let i = 1; i < n; i++) all = Math.max(all, step(i));
  return {file_max_step: all, cuts: cuts.map((t) => {
    const c = Math.round(t * 48000);
    let m = 0;
    for (let i = Math.max(1, c - 240); i < Math.min(n, c + 240); i++) {
      m = Math.max(m, step(i));
    }
    return {t, max_step: m};
  })};
}

if (process.argv[1].endsWith('measure_audio.mjs')) {
  const f = process.argv[2];
  const a = samples(f);
  console.log(JSON.stringify({file: f, ...loudness(f),
    mono_sum_lufs: monoSum(f), ...clipAndSilence(a),
    jumps: cutJumps(a, [2, 5, 6.5, 9, 12])}, null, 2));
}
