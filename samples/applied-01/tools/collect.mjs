// Gather every measurement of the export into out/measurements.json.
// Run after tools/encode.sh. Needs out/work/{probe,pic,text}.json.
import fs from 'node:fs';
import {loudness, monoSum, samples, clipAndSilence, cutJumps}
  from './measure_audio.mjs';

const W = 'out/work';
const FILE = 'out/rimal-reel-master.mp4';
const rd = (f) => JSON.parse(fs.readFileSync(`${W}/${f}`, 'utf8'));
const rep = rd('mix-report.json');

const pre = loudness(`${W}/mixpre.wav`).integrated_lufs;
const post = loudness(`${W}/mix.wav`).integrated_lufs;
const gain = post - pre;
const stem = (name, trim) => loudness(`${W}/${name}.wav`,
  `volume=${trim + gain}dB`);
const a = samples(FILE);
const probe = rd('probe.json');
const v = probe.streams.find((s) => s.codec_type === 'video')
  ?? probe.streams[0];
const au = probe.streams.find((s) => s.codec_name === 'aac');
const out = {
  file: FILE,
  size_bytes: fs.statSync(FILE).size,
  probe: {format: probe.format, video: v, audio: au},
  loudness_export: loudness(FILE),
  mono_sum_lufs: monoSum(FILE),
  signal: clipAndSilence(a),
  cut_jumps: cutJumps(a, [2, 5, 6.5, 9, 12]),
  mix: {target: rep.target, trims_db: rep.trims,
    mix_gain_applied_db: +gain.toFixed(2)},
  stems_in_final_mix: {music: stem('music', rep.trims.music),
    effects: stem('sfx', rep.trims.sfx)},
  picture: rd('pic.json'),
  text: rd('text.json'),
};
fs.writeFileSync('out/measurements.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify({
  size: out.size_bytes, exp: out.loudness_export, mono: out.mono_sum_lufs,
  stems: out.stems_in_final_mix}, null, 1));
