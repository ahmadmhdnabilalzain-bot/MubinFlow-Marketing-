// A talk's question, answer and verdict are the seat's own words: what
// code measured is an event, never a turn (tools/talk-guard.test.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { namesOf, saidByCode, treeOf } from './lib/talk-guard.mjs';
import { readerVerdict } from './lib/social-order-judge.mjs';
import { answerReturns, closeReturns }
  from './lib/site-return-talk.mjs';

const read = (p) => (fs.existsSync(p)
  ? namesOf(treeOf(fs.readFileSync(p, 'utf8'), p), p, () => null) : null);

function codeWords(file) {
  const p = new URL(file, import.meta.url).pathname;
  const tree = treeOf(fs.readFileSync(p, 'utf8'), p);
  return saidByCode(tree, namesOf(tree, p, read)).map(([line]) => line);
}

for (const file of ['approval-run', 'approval-talks', 'picture-judge',
  'website-interaction']) {
  test(`${file}: no turn is written by code`, () => {
    assert.deepEqual(codeWords(`./lib/${file}.mjs`), []);
  });
}

test('site-return: a closed point is confirmed in the reviewer\'s words',
  async () => {
    const point = { id: 'g1', by: 'gulf-reader', kind: 'blocking',
      state: 'open', version: 1, text: 'It reads as translated.' };
    const asked = [];
    const ctx = { order: {}, cacheDir: fs.mkdtempSync(path.join(os.tmpdir(),
      'own-')), seat: async ({ step, task }) => {
      asked.push(step);
      return JSON.stringify(step === 'talk-returns'
        ? { verdicts: JSON.parse(task).map(({ id }) => ({ id,
          settled: true, words: 'Now it reads well.' })) }
        : { done: 'Written anew.' });
    } };
    await answerReturns(ctx, {}, { artifact: 'website-copy', version: 2,
      points: [point], done: { g1: 'Written anew.' } });
    await closeReturns(ctx, {}, 'website-copy', { version: 2,
      status: 'signed-off', reviews: [],
      ledger: [{ ...point, state: 'fixed', closedIn: 2 }] });
    assert.deepEqual(asked, ['talk-returns']);
    assert.equal(ctx.order.talks[0].turns.at(-1).text, 'Now it reads well.');
    fs.rmSync(ctx.cacheDir, { recursive: true, force: true });
  });

test('stranger-buyer: the reader\'s turn is its replies or nothing', () => {
  const reply = { offered: 'a date box', clearInThree: false };
  assert.deepEqual(readerVerdict({ why: [], cold: ['x'], heard: [reply] }),
    { settled: false, words: JSON.stringify(reply) });
  assert.deepEqual(readerVerdict({ why: [], cold: [], heard: [reply] }),
    { settled: true, words: JSON.stringify(reply) });
  // only our own checks faulted it, or the answer was unreadable
  for (const heard of [[], [{ unread: 'offered' }]]) {
    assert.equal(readerVerdict({ why: ['y'], cold: [], heard }), null);
  }
});
