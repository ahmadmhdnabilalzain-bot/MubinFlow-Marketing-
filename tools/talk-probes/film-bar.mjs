// Runs the real compare with the film bar (comparedWithBar): the judge's
// talk with the maker, held over films and remakes.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { comparedWithBar, readBar } from '../lib/film-bar.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';

const lines = (pass) => Object.fromEntries(readBar().aspects.map((a) =>
  [a.id, { pass, seen: pass ? `${a.id} is met` : `${a.id} is missing` }]));

// recorded stand-ins of the judge: its verdict on a film, and one line
// for a ruling and for having it
function bench() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-talk-'));
  const out = path.join(dir, 'film.mp4');
  let takes = 0;
  const run = (pass, remake = true) => {
    if (remake) fs.writeFileSync(out, `take ${takes += 1}`);
    return comparedWithBar({ out, id: 'p1', dir, d: {
      compareBar: counted(async () => ({ aspects: lines(pass) })),
      barSay: counted(async (_role, step) => (step === 'have'
        ? had('I have the ruling.')
        : ruled('Remake the shots that miss a line.', false))) } });
  };
  const talks = () => JSON.parse(fs.readFileSync(path.join(dir,
    'p1-bar.json'), 'utf8')).talks;
  return { run, talks };
}

export default async function probe() {
  const one = bench();
  await assert.rejects(one.run(false), /held against the bar/);
  const block = talkProblems(one.talks());
  await assert.rejects(one.run(false, false), /held against the bar/);
  assert.equal(one.talks()[0].turns.length, 3, 'the same film answers');
  await one.run(true);
  const two = bench();
  for (let n = 0; n < 3; n += 1) {
    await assert.rejects(two.run(false), /held against the bar/);
  }
  return { block, confirmed: one.talks()[0], third: two.talks()[0] };
}
