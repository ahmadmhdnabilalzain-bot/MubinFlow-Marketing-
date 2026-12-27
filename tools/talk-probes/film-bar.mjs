// Runs the real compare with the film bar (comparedWithBar): the judge's
// talk with the maker, over a film and its remakes.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { comparedWithBar, readBar } from '../lib/film-bar.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { makes, reading, seesNew, step } from './plant.mjs';

const lines = (pass) => Object.fromEntries(readBar().aspects.map((a) =>
  [a.id, { pass, seen: pass ? `${a.id} is met` : `${a.id} is missing` }]));

// recorded stand-ins: the judge's verdict on a film, the editor's change to
// it, and one line for a ruling and for having it
function bench() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-talk-'));
  const out = path.join(dir, 'film.mp4');
  fs.writeFileSync(path.join(dir, 'order.json'), '{"jobNumber":"J1"}');
  let takes = 0;
  let captions = false;
  let owed = '';
  const say = async (_role, step, ...asked) => {
    // the editor cuts anew only where its ask held the ruling, and the
    // director passes only that cut
    owed ||= makes(asked);
    if (step === 'confirm' && seesNew(fs.readFileSync(out))) {
      return JSON.stringify({ settled: true, words: 'It is right now.' });
    }
    if (step === 'have') return had('I have the ruling.');
    if (step === 'rule') return ruled('Meet every line.', false);
    captions = !captions;
    return JSON.stringify({ words: 'I change the captions.', captions });
  };
  // `same`: the command once more on the film as it is
  const run = (pass, same = false) => {
    if (!same || owed) fs.writeFileSync(out, `take ${takes += 1}${owed}`);
    return comparedWithBar({ out, id: 'p1', dir, job: 'J1', d: {
      compareBar: reading(counted(async () => ({ aspects:
        lines(pass || seesNew(fs.readFileSync(out))) }))),
      barSay: counted(say) } });
  };
  const talks = () => JSON.parse(fs.readFileSync(path.join(dir,
    'p1-bar.json'), 'utf8')).talks;
  return { run, talks };
}

export default async function probe() {
  const one = bench();
  assert.deepEqual(await one.run(false), { remake: true });
  const block = talkProblems(one.talks());
  await one.run(true);
  const two = bench();
  for (let n = 0; n < 3; n += 1) {
    await two.run(false).catch(() => {});
  }
  // the next compare passes: does the film go on without the confirmation?
  await step(() => two.run(true), (r) => (r?.remake
    ? talkProblems(two.talks()).join('; ') || 'remade' : ''),
  () => two.run(true, true)).catch(() => {});
  return { block, confirmed: one.talks()[0], third: two.talks()[0] };
}
