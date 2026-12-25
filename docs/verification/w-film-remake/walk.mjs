// A free walk of the film remake: the real film road with the real ffmpeg
// join and trim on two synthetic clips (red: the tray, green: the bread).
// The seats and the paid shot are stand-ins; the judge's verdict is read
// from the finished file itself: the bar is met only where it opens green
// and lasts under 5.6 s.
//   node --import tsx docs/verification/w-film-remake/walk.mjs
import '../../../tools/lib/ts-load.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readBar } from '../../../tools/lib/film-bar.mjs';
import { fakePorts } from '../../../tools/lib/genfilm-fakes.mjs';
import { had } from '../../../tools/lib/had-testkit.mjs';
import { makeGenFilm } from '../../../tools/lib/social-genfilm.mjs';
import { assemblePorts } from
  '../../../tools/lib/social-genfilm-assemble-ports.mjs';
import { joinShots, withSound } from
  '../../../tools/lib/social-genfilm-ports.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'walk-'));
const run = (cmd, args) => spawnSync(cmd, args, { maxBuffer: 1 << 26 });
const clip = (colour) => {
  const out = path.join(dir, `${colour}-src.mp4`);
  run('ffmpeg', ['-y', '-f', 'lavfi', '-i',
    `color=c=${colour}:s=1080x1920:r=24:d=3`, '-pix_fmt', 'yuv420p', out]);
  return fs.readFileSync(out);
};
const length = (f) => Number(run('ffprobe', ['-v', 'error', '-show_entries',
  'format=duration', '-of', 'csv=p=0', f]).stdout);
const opens = (f) => {
  const [r, g] = run('ffmpeg', ['-v', 'error', '-i', f, '-frames:v', '1',
    '-vf', 'scale=1:1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']).stdout;
  return g > r ? 'green' : 'red';
};
const clips = { s1: clip('red'), s2: clip('green') };
const bought = [];
const real = await assemblePorts({});
const d = { ...fakePorts([]),
  shot: async (a) => {
    bought.push(a.shot);
    return { bytes: clips[a.shot], costUsd: 0 };
  },
  lastFrame: async (f, out) => run('ffmpeg', ['-y', '-sseof', '-0.1', '-i', f,
    '-frames:v', '1', out]),
  join: async (files, out, shape) => {
    joinShots(files.map(withSound), out, shape);
    console.log(`joined: opens ${opens(out)}, ${length(out).toFixed(2)} s`);
  },
  fitShot: real.fitShot,
  compareBar: async (out, aspects) => {
    const hook = opens(out) === 'green';
    const short = length(out) < 5.6;
    return { aspects: Object.fromEntries(aspects.map((a, i) => [a.id,
      { pass: i === 0 ? hook : i === 1 ? short : true,
        seen: `opens ${opens(out)}, ${length(out).toFixed(2)} s` }])) };
  },
  barSay: async (role, step, task) => {
    console.log(`asked: ${role} (${step})`);
    if (step !== 'answer') return had('I have it.');
    return JSON.stringify({ words: 'Bread first, and a shorter tray.',
      order: ['s2', 's1'], seconds: { s1: 2 } });
  } };
const got = await makeGenFilm({ w: { film: { shots: [
  { scene: 'a baker lifts a tray', seconds: 3 },
  { scene: 'bread on a board', seconds: 3 }] } },
plate: Buffer.from('p'), id: 'p1', dir, d });
const record = JSON.parse(fs.readFileSync(path.join(dir, 'p1-bar.json')));
console.log(`error: ${got.error ?? 'none'}`);
console.log(`shots bought: ${bought.join(', ')}`);
console.log(`lines: ${readBar().aspects.length}, all pass: ${Object.values(
  record.aspects).every((a) => a.pass)}`);
console.log(`recut: ${JSON.stringify(record.recut)}`);
console.log(`talk: ${record.talks[0].state}`);
for (const t of record.talks[0].turns) {
  console.log(`  ${t.by} ${t.kind}: ${t.text.replaceAll('\n', ' / ')
    .slice(0, 100)}`);
}
