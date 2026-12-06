// Mix the two stems and bring the result to the social target by gain
// (two-pass loudnorm in linear mode). Writes out/work/mix.wav and
// out/work/mix-report.json (stem gains and the pass-one measurements).
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';

const W = 'out/work';
const T = {I: -14, TP: -2, LRA: 11};
const G = {music: 0, sfx: -6}; // dB trims set by ear-less measurement
const ff = (args) => execFileSync('ffmpeg', ['-hide_banner', '-nostats',
  '-y', ...args], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']});
const run = (args) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-y', ...args],
    {encoding: 'utf8'});
  return r.stderr + r.stdout;
};

const graph = `[0:a]volume=${G.music}dB,afade=t=in:d=0.005[m];`
  + `[1:a]volume=${G.sfx}dB[s];`
  + '[m][s]amix=inputs=2:normalize=0:duration=longest,'
  + 'acompressor=threshold=0.15:ratio=2.5:attack=4:release=90:makeup=1,'
  + 'afade=t=out:st=14.9:d=0.1';

const pre = `${W}/mixpre.wav`;
ff(['-i', `${W}/music.wav`, '-i', `${W}/sfx.wav`, '-filter_complex',
  graph, '-c:a', 'pcm_f32le', pre]);
const out1 = run(['-i', pre, '-af', `loudnorm=I=${T.I}:TP=${T.TP}:`
  + `LRA=${T.LRA}:print_format=json`, '-f', 'null', '-']);
const m = JSON.parse(out1.slice(out1.lastIndexOf('{')));
const af = `loudnorm=I=${T.I}:TP=${T.TP}:LRA=${T.LRA}:`
  + `measured_I=${m.input_i}:measured_TP=${m.input_tp}:`
  + `measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:`
  + `offset=${m.target_offset}:linear=true`;
ff(['-i', pre, '-af', af, '-ar', '48000', '-c:a', 'pcm_s24le',
  `${W}/mix.wav`]);
fs.writeFileSync(`${W}/mix-report.json`, JSON.stringify(
  {target: T, trims: G, pass1: m}, null, 2));
console.log('pass 1', m.input_i, m.input_tp, 'offset', m.target_offset);
