// The free proofs of parity-film-b (f-takes, f-finish, f-record): run
// the generated film's maker with fake doors that return real lavfi
// clips and print what it did. Run under tsx:
//   node --import tsx tools/genfilm-proof-b.mjs takes|finish|record
// No fal call, no key, no order: nothing leaves this machine.
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { SPOKEN } from './lib/genfilm-fakes.mjs';
import { clip, proofPorts, tmpdir } from './lib/genfilm-proof-doors.mjs';
import { nextStep } from '../packages/media-gen/src/index.ts';

const say = (...a) => console.log(...a);
const ladder = (t) => nextStep(t, { total: 1, unit: 'usd' });

async function takes() {
  const log = []; const dir = tmpdir('takes-');
  // take 1 of the spoken shot is 8 s long where 4 s were asked
  const shot = (a, n) => clip({ secs: n === 1 ? 8 : a.seconds });
  const d = { ...proofPorts(log, { shot }), ladder };
  const film = { ...SPOKEN, retry: true };
  const r = await makeGenFilm({ w: { film }, plate: Buffer.from('p'),
    id: 'p1', dir, d });
  if (r.error) throw new Error(r.error);
  say('film ask: spoken shot s1 (4 s asked), silent shot s2, retry:true');
  say('calls:', log.map((l) => l.name).join(' '));
  say('shot prompts:');
  for (const l of log.filter((x) => x.name === 'shot')) {
    say(`  ${l.arg.seconds} s: ...${l.arg.prompt.slice(0, 120)}`);
  }
  say('shots:', JSON.stringify(r.shots, null, 1));
  say('files kept:', fs.readdirSync(dir).sort().join(' '));
  say('more (zip):', JSON.stringify(r.more));
  say('spend USD:', r.spendUsd);
}

async function finish() {
  const { made } = await import('./lib/genfilm-finish-run.mjs');
  const { spawnSync } = await import('node:child_process');
  const a = await made(false);
  if (a.r.error) throw new Error(a.r.error);
  say('film: two silent lavfi shots; s1 warm and quiet (volume 0.02),');
  say('s2 cool, dark and loud (volume 0.9); real edit-package doors.');
  say('grade (colour distance 0-255 scale, mean / spread):');
  say(JSON.stringify(a.r.finish.grade));
  say('loudness of the join (LUFS / true peak dBTP):');
  say(JSON.stringify(a.r.finish.loudness));
  const ff = (f) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i',
    path.join(a.dir, f), '-af', 'ebur128=peak=true', '-f', 'null', '-'],
  { encoding: 'utf8' }).stderr.split('Summary:')[1]?.replace(/\s+/g, ' ');
  say('ffmpeg ebur128 of the shot s2 as made (raw):', ff('p1-s2-raw.mp4'));
  say('ffmpeg ebur128 of the joined film:', ff('p1.mp4'));
  say('files:', fs.readdirSync(a.dir).sort().join(' '));
  const b = await made(true);
  say('with film.score: score =', JSON.stringify(b.r.finish.score),
    'spend USD', b.r.spendUsd);
  say('finish text for the seat:', (await import(
    './lib/social-genfilm-finish.mjs')).finishText(a.r.finish));
}

async function record() {
  const { recorded } = await import('./lib/social-genfilm-record-cases.mjs');
  const { r, dir, film } = await recorded();
  if (r.error) throw new Error(r.error);
  const names = fs.readdirSync(dir).filter((f) => f.endsWith(
    '.record.json')).sort();
  say('film: spoken shot s1 (retaken once), silent shot s2; real');
  say('madeRecord (provenance.ts), fake fal doors, real lavfi clips.');
  say('records written:', names.join(' '));
  say('in the files of the piece (the zip):', r.more.join(' '));
  for (const n of ['p1-s1.record.json', 'p1.record.json']) {
    say(`--- ${n}`);
    say(fs.readFileSync(path.join(dir, n), 'utf8'));
  }
  const all = names.map((n) => fs.readFileSync(path.join(dir, n),
    'utf8')).join('\n');
  const words = ['Almond Hearth Bakery', 'fal-key-0123456789abcdef',
    film.speaker.look, ...film.shots.flatMap((s) => [s.scene, s.line]
      .filter(Boolean)), 'Image 1 is the speaker'];
  say('order words and secrets found in any record (must be none):',
    JSON.stringify(words.filter((w) => all.includes(w))));
}

const which = { takes, finish, record };
const f = which[process.argv[2]];
if (!f) { console.error('takes|finish|record'); process.exit(2); }
await f();
export { say, path };
