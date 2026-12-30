// A run may die at any write. After two clean runs: no more pictures were
// bought than the clean run buys plus the one in flight, a take that passed
// is not lost, and what the row says is true. Real film road, no model.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { partsDoors, textList } from './lib/genfilm-parts-kit.mjs';
import { header, keptRecord } from './lib/genfilm-prepared-kit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { peopleTalks } from './lib/people-talk.mjs';
import { print } from './lib/picture-identity.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';

const FILM = { ...SPOKEN, shots: SPOKEN.shots.map((x) => ({ ...x,
  seconds: 4 })) };
const WRITES = ['writeFileSync', 'appendFileSync', 'renameSync'];
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'death-'));
// written once, before any run can die
const LIST = textList(tmp());

/** One run of the film in `dir`; the first take of each place is refused. */
function run(dir, bought) {
  const record = path.join(dir, 'record.json');
  const count = new Map();
  const doors = {
    list: structuredClone(LIST),
    talk: peopleTalks({ job: 'J-9', dir, ask: async (c) => ({
      text: c.task.startsWith(TALK_FORM.rule) ? ruled('Mend it.', false)
        : had('The hand is wrong.') }) }),
    picture: async ({ kind, prompt }) => {
      const of = print(prompt.split(' The last picture')[0]);
      count.set(of, bought.filter((b) => b.of === of).length + 1);
      const bytes = Buffer.concat([header(90, 160),
        Buffer.from(`${kind}:${of}:${count.get(of)}`)]);
      bought.push({ of, kind, bytes });
      return { bytes, costUsd: 0.1 };
    },
    judge: async ({ kind, bytes }) => (kind === 'place'
      && /:1$/.test(String(bytes))
      ? { believed: false, change: 'the hand is wrong',
        words: 'The hand is wrong.' }
      : { believed: true, words: 'Real.' }) };
  return makeGenFilm({ w: { film: FILM }, id: 'p1', dir,
    plate: Buffer.from('p'), approved: true, d: { ...fakePorts([]),
      prepared: undefined, modelRecord: record,
      parts: partsDoors([], doors) } })
    .catch((e) => ({ error: e.message }));
}

/** Runs once, dying at write number `at` (0 never): every write from there
 * on fails. Gives the number of writes tried. */
async function dying(t, dir, bought, at) {
  let writes = 0;
  const mocks = WRITES.map((name) => {
    const real = fs[name];
    return t.mock.method(fs, name, (...args) => {
      writes += 1;
      if (at && writes >= at) throw new Error('the run died');
      return real(...args);
    });
  });
  await run(dir, bought);
  for (const m of mocks) m.mock.restore();
  return writes;
}

/** True where a take was counted and its bytes never reached the disk: it
 * died in flight, and the count stands (two paid makes in all). */
const lostOne = (dir) => {
  if (!fs.existsSync(path.join(dir, 'p1-made-parts.json'))) return false;
  const made = JSON.parse(fs.readFileSync(path.join(dir,
    'p1-made-parts.json')));
  const kept = fs.readdirSync(path.join(dir, 'takes')).flatMap((t) => fs
    .readdirSync(path.join(dir, 'takes', t))
    .filter((f) => f.endsWith('.png')));
  const counted = Object.values(made.takes).reduce((n, r) => n + r.n, 0);
  return counted > kept.length;
};

const fresh = () => {
  const dir = tmp();
  keptRecord(path.join(dir, 'record.json'));
  return dir;
};

test('killed at every write, two clean runs lose no passing take, buy at '
  + 'most one more and say nothing untrue', async (t) => {
  const clean = [];
  const dir = fresh();
  const writes = await dying(t, dir, clean, 0);
  const end = await run(dir, clean);
  assert.equal(end.error, undefined, 'the clean road makes the film');
  const bad = [];
  for (let at = 1; at <= writes; at += 1) {
    const died = fresh();
    const bought = [];
    await dying(t, died, bought, at);
    // a new process: nothing it held in memory is left
    const next = tmp();
    fs.cpSync(died, next, { recursive: true });
    await run(next, bought);
    const last = await run(next, bought);
    if (bought.length > clean.length + 1) {
      bad.push(`${at}: bought ${bought.length} of ${clean.length}`);
    }
    // held only for a take lost in flight: one on file is never lost
    if (last.error && !lostOne(next)) {
      bad.push(`${at}: ${last.error}`);
    }
  }
  assert.deepEqual(bad, [], `${writes} writes`);
});
