// Mixes the stems (gains from env), sets the level to the target, limits.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';

const dir = process.argv[2] ?? 'work/audio';
const target = Number(process.argv[3] ?? -14.2);
const gains = process.env.GAINS ?? '{"bed":1,"accents":1.1,"ambience":0.4}';
execFileSync('node', ['src/audio/build.mjs', dir], {
  env: { ...process.env, GAINS: gains },
});

function lufs(file) {
  const r = spawnSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-nostats',
      '-i',
      file,
      '-af',
      'ebur128=peak=true',
      '-f',
      'null',
      '-',
    ],
    { encoding: 'utf8' },
  );
  return r.stderr;
}
const run = (a) =>
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...a]);
const parse = (txt) =>
  Number(/I:\s+(-?[\d.]+) LUFS/g.exec(txt.split('Summary')[1])[1]);

let g = 0;
for (let i = 0; i < 3; i++) {
  run([
    '-i',
    `${dir}/mix-raw.wav`,
    '-af',
    `volume=${g}dB,alimiter=limit=0.76:attack=3:release=40:level=0`,
    '-c:a',
    'pcm_f32le',
    `${dir}/mix.wav`,
  ]);
  const e = parse(lufs(`${dir}/mix.wav`));
  g += target - e;
}
console.log('master gain dB', g.toFixed(2));
fs.writeFileSync(`${dir}/master-gain.txt`, String(g));
