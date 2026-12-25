// Moves the "date" clip half a second and shows that only its sound
// moved, that the approved bed stayed frozen and how the two mixes
// compare at equal loudness. Run from the repository root:
//   npx tsx docs/proofs/three-video-sources/move-one-clip.mts <out-dir>
// (first render both films into <out-dir>, see README.md)
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { composeSoundEvents } from
  '../../../packages/studio/src/sound/compose';
import { changedStems, equalLoudness, freezeStems, measureLoudness }
  from '../../../packages/audio-check/src/index';

const here = path.dirname(new URL(import.meta.url).pathname);
const out = process.argv[2];
if (!out) throw new Error('usage: move-one-clip.mts <out-dir>');
const read = (f: string) => JSON.parse(fs.readFileSync(
  path.join(here, f), 'utf8'));
const sha = (f: string) => createHash('sha256').update(fs.readFileSync(f))
  .digest('hex').slice(0, 12);

const run = (comp: unknown, name: string) => composeSoundEvents(
  comp as Record<string, unknown>, path.join(out, name)).landings;

const before = read('tarsh-open-days.json');
const after = structuredClone(before);
for (const t of after.tracks) {
  for (const c of t.clips) if (c.id === 'date') c.from += 15;
}
fs.writeFileSync(path.join(here, 'tarsh-open-days-moved.json'),
  `${JSON.stringify(after, null, 1)}\n`);
const a = run(before, 'sounds-v1');
const b = run(after, 'sounds-v2');
const rows = a.map((l, i) => ({ event: l.event, v1: l.atSeconds,
  v2: b[i]!.atSeconds, movedS: +(b[i]!.atSeconds - l.atSeconds).toFixed(3),
  sameSound: sha(l.file) === sha(b[i]!.file) }));
const bed = (ls: typeof a) => ls.find((l) => l.event === 'bed')!.file;
const lock = await freezeStems({ bed: bed(a) });
const changed = await changedStems(lock, { bed: bed(b) });
const [m1, m2] = [path.join(out, 'v1.mp4'), path.join(out, 'v2.mp4')];
const level = await equalLoudness(m1, m2, out);
const measured = await Promise.all([m1, m2, ...level.files].map(
  measureLoudness));
console.log(JSON.stringify({ rows, frozenBedChanged: changed,
  gainDb: level.gainDb, lufs: {
    v1: measured[0]!.lufs, v2: measured[1]!.lufs,
    v1Level: measured[2]!.lufs, v2Level: measured[3]!.lufs },
  truePeakDb: [measured[0]!.truePeakDb, measured[1]!.truePeakDb] },
null, 2));
