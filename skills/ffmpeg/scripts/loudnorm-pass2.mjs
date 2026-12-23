// Build the second-pass loudnorm command from a first-pass measurement.
// Usage: node loudnorm-pass2.mjs first.json in.mp4 out.mp4
//          [--I -14] [--TP -1] [--LRA 11]
// first.json holds the JSON block loudnorm prints with print_format=json
// (the raw ffmpeg log is accepted too: the last {...} block is used).
import fs from 'node:fs';

export function parseMeasurement(text) {
  const blocks = text.match(/\{[^{}]*\}/g);
  if (!blocks) throw new Error('no JSON block in the measurement');
  const m = JSON.parse(blocks[blocks.length - 1]);
  for (const k of ['input_i', 'input_tp', 'input_lra', 'input_thresh',
    'target_offset']) {
    if (m[k] === undefined) throw new Error(`measurement lacks ${k}`);
  }
  return m;
}

// One shell word per argument, whatever the file is called.
function word(a) {
  if (/^[\w./+-]+$/.test(a)) return a;
  if (/^[\w./+:=-]+$/.test(a)) return `"${a}"`;
  return `'${a.replace(/'/g, "'\\''")}'`;
}
export function buildPass2(measure, target, files) {
  const t = { I: -14, TP: -1, LRA: 11, ...target };
  const num = (k) => Number(measure[k]);
  const warnings = [];
  if (!Number.isFinite(num('input_i')) || num('input_i') < -70) {
    throw new Error('input is silent or below the gate: nothing to '
      + 'normalise; check the source before running pass two');
  }
  if (num('input_tp') > 0) {
    warnings.push('input true peak above 0 dBTP: the source is clipped;'
      + ' loudnorm cannot repair it');
  }
  if (t.LRA < num('input_lra')) {
    warnings.push(`target LRA ${t.LRA} is below the source ${num('input_lra')}`
      + ': linear mode will revert to dynamic');
  }
  if (num('input_lra') === 0) {
    warnings.push('measured LRA is 0 (a steady tone): linear mode '
      + 'will revert to dynamic');
  }
  const gain = t.I - num('input_i');
  if (num('input_tp') + gain > t.TP) {
    warnings.push(`gain of ${gain.toFixed(1)} dB would put the peak at `
      + `${(num('input_tp') + gain).toFixed(1)} dBTP, above ${t.TP}: `
      + 'linear mode will revert to dynamic; the largest linear gain is '
      + `${(t.TP - num('input_tp')).toFixed(1)} dB`);
  }
  const filter = `loudnorm=I=${t.I}:TP=${t.TP}:LRA=${t.LRA}`
    + `:measured_I=${measure.input_i}:measured_LRA=${measure.input_lra}`
    + `:measured_TP=${measure.input_tp}`
    + `:measured_thresh=${measure.input_thresh}`
    + `:offset=${measure.target_offset}:linear=true:print_format=summary`;
  const args = ['-i', files.in, '-af', filter, '-c:v', 'copy',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', files.out];
  return { filter, args, warnings,
    command: ['ffmpeg', ...args.map(word)].join(' ') };
}

if (process.argv[1] && process.argv[1].endsWith('loudnorm-pass2.mjs')) {
  const [first, inp, out, ...rest] = process.argv.slice(2);
  if (!first || !inp || !out) {
    console.error('usage: node loudnorm-pass2.mjs first.json in out '
      + '[--I n] [--TP n] [--LRA n]');
    process.exit(2);
  }
  const target = {};
  for (let i = 0; i < rest.length; i += 2) {
    target[rest[i].replace(/^--/, '')] = Number(rest[i + 1]);
  }
  try {
    const m = parseMeasurement(fs.readFileSync(first, 'utf8'));
    const r = buildPass2(m, target, { in: inp, out });
    for (const w of r.warnings) console.error(`WARNING: ${w}`);
    console.log(r.command);
  } catch (e) {
    console.error(`ERROR: ${e.message}`);
    process.exit(1);
  }
}
