// A silent judge never opens the client's approval: a person's answer on
// the held row buys one more asking and no verdict. Approval opens only
// once a verdict for that very build is on file.
import test from 'node:test';
import assert from 'node:assert/strict';
import { noAnswer } from './lib/seat-silence.mjs';
import { buildMatchProblems, matchDue } from './lib/build-match.mjs';
import { stateOf } from './lib/website-state.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { read, run, seat, world } from './lib/build-match-testkit.mjs';

const doors = (file) => {
  const order = read(file);
  return { step: stateOf({ ...order, signed: ['brief-confirm',
    'website-build'], conceptPath: 'cards', cardPick: undefined },
  file).step,
  due: matchDue(order, file),
  refused: buildMatchProblems(order, 1, file) };
};

test('silent judge, answered by a person: approval stays shut until a '
  + 'verdict is on file', async () => {
  const w = world();
  let silent = true;
  const match = seat(['match']);
  const step = () => run(w, { ask: async (q) => {
    if (silent) throw noAnswer('seat down');
    return match(q);
  } });
  const shut = (when) => {
    const d = doors(w.file);
    assert.equal(d.step, 'build-match', `${when}: ${d.step}`);
    assert.equal(d.due, true, when);
    assert.match(d.refused.join('; '), /was not compared/, when);
    assert.equal((read(w.file).buildMatch ?? []).length, 0, when);
  };
  assert.equal((await step()).ok, false);
  shut('after the silence');
  for (const by of ['account-manager', 'operations-manager']) {
    const [row] = openRows(w.file, 'J1');
    await releaseRow(w.file, 'J1', { matter: row.matter, by,
      words: 'The seat is back: go on with it.' });
    shut(`${by} answered, before the run`);
    assert.equal((await step()).ok, false);
    shut(`${by} answered, after the run`);
  }
  silent = false;
  const [row] = openRows(w.file, 'J1');
  await releaseRow(w.file, 'J1', { matter: row.matter,
    by: 'account-manager', words: 'Go on.' });
  assert.equal((await step()).ok, true);
  const open = doors(w.file);
  assert.equal(read(w.file).buildMatch.at(-1).verdict, 'match');
  assert.equal(open.due, false);
  assert.notEqual(open.step, 'build-match');
  // the scratch order names no sector, which the sector bar says by itself
  assert.deepEqual(open.refused.filter((x) => x.startsWith('build match')),
    []);
});
