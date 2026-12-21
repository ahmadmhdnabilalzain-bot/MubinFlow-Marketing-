// The cases of tools/social-genfilm-record.test.mjs, run under tsx: a
// generated film made with the media package's real `madeRecord`
// (provenance.ts) and fake fal doors that hand back real lavfi clips.
// The shot is made twice (a retake) so every kind of record is written.
// Prints one JSON line. Nothing is sent.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { makeGenFilm } from './social-genfilm.mjs';
import { clip, proofPorts, tmpdir } from './genfilm-proof-doors.mjs';
import { SPOKEN } from './genfilm-fakes.mjs';
import { nextStep } from '../../packages/media-gen/src/index.ts';
import { madeRecord } from '../../packages/media-gen/src/provenance.ts';

const NAME = 'Almond Hearth Bakery';
const KEY = 'fal-key-0123456789abcdef';
export async function recorded() {
  const log = []; const dir = tmpdir('record-');
  const shot = (a, n) => clip({ secs: n === 1 ? 8 : a.seconds });
  const d = { ...proofPorts(log, { shot }), madeRecord,
    ladder: (t) => nextStep(t, { total: 1, unit: 'usd' }),
    readAt: '2026-12-18', secrets: () => [NAME, KEY],
    now: () => new Date('2026-12-21T08:00:00Z') };
  const film = { ...SPOKEN, retry: true };
  const r = await makeGenFilm({ w: { film }, plate: Buffer.from('p'),
    id: 'p1', dir, d });
  return { r, dir, film };
}

if (process.argv[1].endsWith('record-cases.mjs')) {
  const { r, dir, film } = await recorded();
  const names = fs.readdirSync(dir).filter((f) => f.endsWith(
    '.record.json')).sort();
  const text = names.map((n) => fs.readFileSync(path.join(dir, n), 'utf8'));
  const rec = (n) => JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8'));
  const hash = (f) => createHash('sha256').update(fs.readFileSync(
    path.join(dir, f))).digest('hex');
  const words = [NAME, KEY, SPOKEN.speaker.look, ...film.shots.flatMap((s) =>
    [s.scene, s.line].filter(Boolean)), 'Image 1 is the speaker'];
  console.log(JSON.stringify({ error: r.error, names, more: r.more,
    records: r.records, leaks: words.filter((w) => text.some((t) => t
      .includes(w))), film: rec('p1.record.json'), shot: rec(
      'p1-s1.record.json'), hashOk: hash('p1-s1.mp4') === rec(
      'p1-s1.record.json').resultHash && hash('p1.mp4') === rec(
      'p1.record.json').resultHash, keys: Object.keys(rec(
      'p1-s1.record.json')).sort() }));
}
