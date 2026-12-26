// Free proof of the long generated film (LEDGER 4wi, parity f-long):
// a 60 s script is planned, checked against a cap, cut into shots and
// job waves, "made" by fake doors that write ffmpeg lavfi stand-in
// clips (no fal call, no paid or judged run), and the stand-in shots
// are joined by the real ffmpeg join into one 60 s film that is probed.
// Run: node --import tsx tools/film-long-proof.mjs > docs/verification/
// parity-film-long.txt
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { joinShots, withSound } from './lib/social-genfilm-ports.mjs';
import { expandFilm, estimate, jobWaves, spendRefusal }
  from './lib/social-genfilm-long.mjs';
import { standInPng } from './lib/social-pictures.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'film-long-'));
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`${cmd}: ${r.stderr.slice(0, 300)}`);
  return r.stdout;
};
const probe = (f) => JSON.parse(run('ffprobe', ['-v', 'error',
  '-count_frames', '-select_streams', 'v:0', '-show_entries',
  'stream=width,height,nb_read_frames:format=duration', '-of', 'json',
  f]));
const hue = (n) => ((n * 2654435) % 0xffffff).toString(16)
  .padStart(6, '0');
let n = 0; const log = [];
const doors = { // stand-in shots: a lavfi colour clip, 9:16, per shot
  budget: async () => ({ capUsd: 3, spentUsd: 0 }),
  animatic: async (shots, out) => { fs.writeFileSync(out, 'animatic');
    return { seconds: shots.reduce((a, s) => a + s.seconds, 0) }; },
  seconds: async () => 3, portrait: async () => ({ bytes: standInPng() }),
  castVoice: async () => ({ voiceId: 'v-en-1', name: 'Test Voice',
    reason: 'fits the character' }),
  faces: async () => 1, speech: async () => ({ bytes: Buffer.from('x') }),
  shot: async (a) => { log.push(`${a.fn} ${a.seconds} s`);
    const f = path.join(tmp, `stand-in-${++n}.mp4`);
    run('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
      `color=c=0x${hue(n)}:s=270x480:r=30:d=${a.seconds}`, '-pix_fmt',
      'yuv420p', '-c:v', 'libx264', f]);
    return { bytes: fs.readFileSync(f), costUsd: a.seconds * 0.05 }; },
  lastFrame: async (f, out) => run('ffmpeg', ['-y', '-v', 'error',
    '-sseof', '-0.2', '-i', f, '-frames:v', '1', out]),
  join: async (files, out) => joinShots(files.map(withSound), out),
  probe: async (f) => { const j = probe(f);
    return { lengthMs: Math.round(j.format.duration * 1000),
      width: j.streams[0].width, height: j.streams[0].height,
      frames: Number(j.streams[0].nb_read_frames) }; },
};
const BEATS = ['The oven door opens on a tray of dates, steam rising',
  'Hands roll dough on a marble counter in morning light',
  'Loaves slide onto the counter beside a brass scale',
  'A customer\'s hands take a bag of bread across the counter',
  'The shop sign is turned to open in the early light',
  'The tray of loaves is carried to the window display'];
const say = (x = '') => console.log(x);
const sum = (f) => f.shots.reduce((a, s) => a + s.seconds, 0);

say('parity-film-long: a 60 s generated film, planned and joined from '
  + 'stand-in shots (fake doors, ffmpeg lavfi clips; no fal call)');
say(`date: ${new Date().toISOString().slice(0, 10)}`);
say();
for (const s of [60, 61]) {
  const x = await expandFilm({ script: BEATS, seconds: s });
  say(`ask: ${BEATS.length} beats, seconds ${s} -> ${x.faults.length
    ? `REFUSED: ${x.faults[0]}` : 'planned'}`);
}
const dflt = await expandFilm({ script: BEATS });
say(`ask: no length named -> ${sum(dflt.film)} s (the 45 s default)`);
say();
const e = await expandFilm({ script: BEATS, seconds: 60 });
say(`60 s film: ${e.film.shots.length} shots, each 2 to 8 s: ${e.film
  .shots.map((s) => s.seconds).join(' ')}`);
say(`cut: ${e.cut.map((c) => `beat ${c.beat} (${c.seconds} s) -> ${c.shots
  .join('+')}`).join('; ')}`);
const w = await jobWaves(e.film);
say(`job waves (${w.jobs} jobs): ${w.waves.map((x, i) =>
  `${i + 1}:[${x.join(',')}]`).join(' ')}`);
const est = estimate(e.film);
say(`estimated spend before making: $${(est.micros / 1e6).toFixed(2)} for `
  + `${est.seconds} s (${est.class})`);
for (const cap of [2.5, 3]) {
  const why = spendRefusal(e.film);
  say(`cap $${cap.toFixed(2)}: ${why.length ? `REFUSED: ${why[0]}`
    : 'inside the cap, may be made'}`);
}
say();
const made = await makeGenFilm({ w: { film: { script: BEATS,
  seconds: 60 } }, plate: standInPng(), id: 'long', dir: tmp, d: doors });
if (made.error) throw new Error(made.error);
say(`made (stand-in shots, order cap $3.00): ${made.file}`);
say(`  shots made: ${log.length} (${log.join(', ')})`);
say(`  joined film: ${(made.lengthMs / 1000).toFixed(1)} s, ${made.width} x `
  + `${made.height}, ${made.frames} frames`);
say(`  record: class ${made.long.class}, ${made.long.seconds} s, `
  + `estimate $${made.long.estimateUsd.toFixed(2)}, spend `
  + `$${made.spendUsd.toFixed(2)}, ${made.long.cut.length} beats, `
  + `${made.long.waves.length} waves`);
say('This run measures that the plan, the checks and the join hold; it '
  + 'does not say how a real film looks.');
