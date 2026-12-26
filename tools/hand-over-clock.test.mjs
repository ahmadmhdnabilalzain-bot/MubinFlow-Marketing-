// The order's clock runs the hand-overs of a ruled talk still open: with
// no `hand-overs` command from anyone, the maker is asked again, and where
// every asking is used the order is held with its row (LEDGER 4rd).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { had, ruled } from './lib/had-testkit.mjs';
import { runHandOvers } from './lib/hand-over.mjs';
import { directorSignOff } from './lib/visual-flow-records.mjs';
import { later } from './lib/hand-over-later-testkit.mjs';
import { held, reopen } from './lib/talk-ruling.mjs';
import { websiteOrderPort } from './lib/website-order-port.mjs';

// a maker who delivers gives the document again, changed
const seats = (delivers, seen) => async (q) => {
  if (q.task.includes('cannot stay as it is')) {
    seen.push('maker');
    return { text: JSON.stringify({ kind: 'document', document: delivers
      ? 'The hero line, for phones.' : 'The hero line.' }) };
  }
  if (q.task.includes('Confirm or not')) {
    return { text: '{"settled":true,"words":"I take it."}' };
  }
  if (q.task.includes('Rule on it')) return { text: ruled('Name it.', false) };
  if (q.task.includes('"confirmed"')) return { text: had('I have it.') };
  if (q.task.includes('Answer the open')) return { text: 'For phones.' };
  return { text: JSON.stringify({ 'website-design': { usable: false,
    words: 'Which screen?' } }) };
};

async function ruledOpen() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hand-clock-'));
  fs.writeFileSync(path.join(dir, 'copy.md'), 'The hero line.');
  const file = path.join(dir, 'order.json');
  // not a website document: those are made again as documents (make)
  const made = { artifact: 'website-design', role: 'graphic-designer',
    round: 1, files: ['copy.md'] };
  fs.writeFileSync(file, JSON.stringify({ records: [
    { ...made, kind: 'make' },
    { artifact: 'website-build', role: 'web-developer', kind: 'make' },
    directorSignOff({}, { ...made, role: 'creative-director' },
      { version: 1, model: 'stand-in' })] }));
  const order = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  await runHandOvers(file, {}, { ask: seats(false, []) }).catch(() => {});
  assert.equal(order().talks[0].stands, false, 'set-up: no ruling');
  assert.equal(order().talks[0].acted, undefined, 'set-up: acted');
  return { file, order };
}

const clock = (file, delivers, seen) => websiteOrderPort('c', { o: file },
  { main: async () => {} }, false,
  { 'hand-overs': { ask: seats(delivers, seen) } }).state('c', 'o');

test('the clock tries a ruled, open hand-over again', async () => {
  const { file, order } = await ruledOpen();
  const seen = [];
  await clock(file, true, seen);
  assert.deepEqual(seen, ['maker']);
  assert.ok(order().talks[0].acted, 'the ruled hand-over was never tried');
  await clock(file, true, seen);
  assert.deepEqual(seen, ['maker'], 'nothing is left to ask');
});

test('a maker who never delivers: counted tries, then held with a row',
  async () => {
    const { file, order } = await ruledOpen();
    const seen = [];
    for (let n = 0; n < 5; n += 1) await clock(file, false, seen);
    assert.ok(seen.length <= 1, `asked ${seen.length} more times`);
    assert.ok(!order().talks[0].acted);
    const rows = order().approvals.filter((r) => r.kind === 'held');
    assert.equal(rows.length, 1);
    assert.equal(rows[0].matter, order().talks[0].id);
    assert.equal(rows[0].to, 'account-manager');
  });

test('the line drops at the one who asked: one row, no new make', async () => {
  const { file, order } = await ruledOpen();
  // held once, then released by the account manager: both tries are back
  await clock(file, false, []);
  const was = order();
  assert.ok(held(was.talks[0]), 'set-up: not held');
  fs.writeFileSync(file, JSON.stringify({ ...was, approvals: [],
    talks: [reopen(was.talks[0], 'Try again.')] }));
  const seen = [];
  const answer = seats(true, seen);
  const drops = async (q) => {
    if (q.task.includes('Confirm or not')) throw new Error('line dropped');
    return answer(q);
  };
  await websiteOrderPort('c', { o: file }, { main: async () => {} }, false,
    { 'hand-overs': { ask: drops } }).state('c', 'o');
  assert.deepEqual(seen, ['maker']);
  // a line that drops is an unanswered ask: one row, and no try counted
  const rows = () => (order().approvals ?? [])
    .filter((r) => r.kind === 'held');
  assert.equal(rows().length, 1);
  later(file, 11);
  await clock(file, true, seen);
  assert.deepEqual(seen, ['maker'], 'the paid text was bought again');
  assert.ok(order().talks[0].acted);
  assert.deepEqual(rows(), []);
});

test('released and then delivered: the clock takes the row off', async () => {
  const { file, order } = await ruledOpen();
  await clock(file, false, []);
  const was = order();
  assert.equal(was.approvals.filter((r) => r.kind === 'held').length, 1,
    'set-up: no row');
  fs.writeFileSync(file, JSON.stringify({ ...was,
    talks: [reopen(was.talks[0], 'Try again.')] }));
  await clock(file, true, []);
  assert.ok(order().talks[0].acted, 'set-up: not delivered');
  assert.deepEqual(order().approvals.filter((r) => r.kind === 'held'), []);
});
