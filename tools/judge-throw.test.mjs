// A judge read on the website's step road that gives no verdict throws:
// the step is then held, with one row the clock wakes. Never silent.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { readRanks } from './lib/bar-judge.mjs';
import { openRows } from './lib/held-rows.mjs';
import { withOutcome } from './lib/run-outcome.mjs';

const lib = (name) => import(`./lib/${name}.mjs`);
const READERS = [
  ['cd-judge', 'parseCd', [['idea']]],
  ['floor-social', 'parseScores', [['A']]],
  ['bar-judge', 'readRanks', [[{ label: 'A', concepts: [{}] }]]],
  ['page-review-verdict', 'readScores', [['A']]],
  ['sector-bar-compare', 'readRanking', [['A', 'B']]],
  ['second-read', 'choiceOf', []],
  ['concept-distinct-judge', 'parseDifference', []],
  ['fresh-eyes', 'freshAnswers', []],
  ['rule-answer', 'parseRead', [[], [{ id: 1, text: 'a', notes: [] }]]],
  ['concept-select', 'parseScores', []],
  ['concept-select', 'samePairs', [2]],
  ['gen-loop-record', 'parseReview', [[{ id: 's' }]]],
];
const BAD = ['I could not see it. {"verdict":"pass"}',
  '{"verdict":"pass"} {"verdict":"fault"}'];

function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'thr-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J-1' }));
  return file;
}

/** Two runs of one step: held both times, on one row. */
async function held(name, step) {
  const file = order();
  for (let n = 0; n < 2; n += 1) {
    const r = await withOutcome(file, step, 'J-1', 'website-concept');
    assert.equal(r.code, 'held', name);
  }
  const rows = openRows(file, 'J-1');
  assert.deepEqual(rows.map((r) => r.clock), [true], name);
  // what the Account Manager reads: which piece, what failed, what to do
  assert.match(rows[0].why, new RegExp('^The step website-concept of job J-1'
    + " is held: the judge's answer could not be used and nothing passed\\. "
    + 'Release it and the judge is asked again \\(.*\\)\\.$', 's'), name);
}

for (const [name, fn, rest] of READERS) {
  test(`${name} ${fn}: no verdict holds the step on one row`, async () => {
    const m = await lib(name);
    for (const text of BAD) {
      await held(`${name}: ${text}`, async () => m[fn](text, ...rest));
    }
  });
}

test('people-judge and build-match: the same', async () => {
  const { judgePeople } = await lib('people-judge');
  const { seatVerdict } = await lib('build-match-compare');
  const ask = async () => ({ text: BAD[0] });
  await held('people-judge', () => judgePeople({ bytes: Buffer.from('x'),
    ask, models: { find: 'm', judge: 'm' }, cut: () => [{}] }));
  await held('build-match', () => seatVerdict([], ask, 'm'));
});

test('a step that fails with no judge read is thrown as it was', async () => {
  await assert.rejects(withOutcome(order(), async () => {
    throw new Error('disk full');
  }, 'J-1'), /disk full/);
});

test('the judge\'s ranking is read only where said alone', () => {
  const rank = { setRanks: ['X'], conceptRanks: ['X1'], reasons: {} };
  const blind = [{ label: 'X', concepts: [{}] }];
  const j = JSON.stringify(rank);
  assert.deepEqual(readRanks(j, blind), rank);
  assert.deepEqual(readRanks(`\`\`\`json\n${j}\n\`\`\``, blind), rank);
  assert.throws(() => readRanks(`I see no sets. The form: ${j}`, blind));
});
