// Two-pass loudness normalisation with ffmpeg loudnorm (W-CAPTIONS).
// Pass 1 measures the file; pass 2 applies the measured values as one
// straight gain (linear mode), so the voice keeps its dynamics. The
// result is measured again, independently of the second pass's own
// report, and compared with the target before it is called done.
import { spawnSync } from 'node:child_process';
import { LOUDNESS_TARGET } from './captions-spec.mjs';

const ff = (args) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return { code: r.status, err: r.stderr ?? '' };
};

const base = (t) => `I=${t.integratedLufs}:TP=${t.truePeakDb}:LRA=${t.lra}`;

/** The last JSON block loudnorm prints on stderr, as numbers. */
export function parseLoudnorm(stderr) {
  const at = stderr.lastIndexOf('{');
  const end = stderr.indexOf('}', at);
  if (at < 0 || end < 0) throw new Error('loudnorm printed no '
    + 'measurement; the file may have no sound');
  const j = JSON.parse(stderr.slice(at, end + 1));
  const num = (k) => Number(j[k]);
  return { inputLufs: num('input_i'), inputTruePeakDb: num('input_tp'),
    inputLra: num('input_lra'), inputThresh: num('input_thresh'),
    outputLufs: num('output_i'), outputTruePeakDb: num('output_tp'),
    offset: num('target_offset'), type: j.normalization_type };
}

/** Pass 1: the file's own loudness, nothing written. */
export function measure(file, t = LOUDNESS_TARGET) {
  const r = ff(['-i', file, '-vn', '-af',
    `loudnorm=${base(t)}:print_format=json`, '-f', 'null', '-']);
  if (r.code !== 0) throw new Error(`could not read the sound of ${
    file}: ${r.err.slice(-300)}`);
  return parseLoudnorm(r.err);
}

/** The filter of pass 2 from pass 1's numbers. */
export function secondPassFilter(m, t = LOUDNESS_TARGET) {
  return `loudnorm=${base(t)}:measured_I=${m.inputLufs}:measured_TP=${
    m.inputTruePeakDb}:measured_LRA=${m.inputLra}:measured_thresh=${
    m.inputThresh}:offset=${m.offset}:linear=true:print_format=json`;
}

/** The reasons a measure cannot be normalised, in words; [] if it can.
 * Silence has no loudness to bring to a target. */
export function loudnessRefusal(m) {
  if (!Number.isFinite(m.inputLufs) || m.inputLufs < -70) return [
    `the voice-over is silent (${m.inputLufs} LUFS): there is no `
    + 'loudness to bring to the target; check the file'];
  return [];
}

const codecOf = (out) => /\.(m4a|mp4|aac)$/i.test(out)
  ? ['-c:a', 'aac', '-b:a', '160k'] : ['-c:a', 'pcm_s24le'];

/** The gain (dB) that brings `m` to the target, and whether a straight
 * gain keeps the true peak under the limit (loudnorm's linear mode
 * needs that room; without it loudnorm falls back to compressing). */
export function gainPlan(m, t = LOUDNESS_TARGET) {
  const gainDb = t.integratedLufs - m.inputLufs;
  return { gainDb, linear: m.inputTruePeakDb + gainDb <= t.truePeakDb };
}

/** The fallback when a straight gain would pass the true-peak limit:
 * gain, then a limiter set a dB under the limit (it limits sample
 * peaks; the true peak is measured after), repeated up to five times
 * with the gain corrected by what was measured. */
function gainAndLimit(file, out, before, t) {
  const lim = 10 ** ((t.truePeakDb - 1) / 20);
  let gain = gainPlan(before, t).gainDb;
  let after;
  for (let i = 0; i < 5; i += 1) {
    const r = ff(['-y', '-i', file, '-vn', '-af', `volume=${gain.toFixed(
      3)}dB,alimiter=limit=${lim.toFixed(4)}:attack=5:release=50:`
      + 'level=disabled', '-ar', '48000', ...codecOf(out), out]);
    if (r.code !== 0) throw new Error(`limiter pass failed: ${r.err
      .slice(-300)}`);
    after = measure(out, t);
    const miss = t.integratedLufs - after.inputLufs;
    if (Math.abs(miss) <= 0.3) break;
    gain += miss;
  }
  return { after, pass2: { type: 'gain-limiter', gainDb: +gain
    .toFixed(2) } };
}

/** Normalises `file` to `out` (48 kHz, AAC when `.m4a` or `.mp4`,
 * else 24-bit PCM): loudnorm in linear mode (the second pass, from the
 * measure of the first) when a straight gain fits under the true-peak
 * limit and loudnorm accepts it, else gain and a limiter. Returns
 * what was measured before and after, and whether the result is within
 * the target; throws in words when the file cannot be read or is
 * silent. */
export function normalise(file, out, t = LOUDNESS_TARGET) {
  const before = measure(file, t);
  const why = loudnessRefusal(before);
  if (why.length) throw new Error(why[0]);
  let got;
  if (gainPlan(before, t).linear) {
    const r = ff(['-y', '-i', file, '-vn', '-af', secondPassFilter(
      before, t), '-ar', '48000', ...codecOf(out), out]);
    if (r.code !== 0) throw new Error(`loudnorm pass 2 failed: ${
      r.err.slice(-300)}`);
    const p2 = parseLoudnorm(r.err);
    // loudnorm applies a straight gain only when it judges the file fit
    // for it (a steady tone with no loudness range is not); when it
    // fell back to compressing, the straight gain below is used instead
    if (p2.type === 'linear') got = { after: measure(out, t),
      pass2: { type: 'loudnorm-linear', offset: p2.offset } };
  }
  got ??= gainAndLimit(file, out, before, t);
  const { after } = got;
  const off = after.inputLufs - t.integratedLufs;
  return { target: { integratedLufs: t.integratedLufs,
    truePeakDb: t.truePeakDb, source: t.source },
  before: { lufs: before.inputLufs, truePeakDb: before.inputTruePeakDb,
    lra: before.inputLra },
  pass2: got.pass2,
  after: { lufs: after.inputLufs, truePeakDb: after.inputTruePeakDb,
    lra: after.inputLra },
  withinTarget: Math.abs(off) <= t.toleranceLu
    && after.inputTruePeakDb <= t.truePeakDb + 0.1 };
}
