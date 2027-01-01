// In the talks of a made document and its approvals every word is an
// agent's own: code files events, and a record names the talks kept.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import 'tsx';
import { openRead, readHeard } from './lib/second-read.mjs';
import { answered, answerOpen, handUp, raise, readOpen }
  from './lib/approval-talks.mjs';
import { directorSignOff } from './lib/visual-flow-records.mjs';

const CD = 'creative-director';
// a run each time the seat is next due: at once, then at 10 and 60 minutes
const DUE = [0, 10, 60].map((m) => new Date(Date.UTC(2026, 11, 7, 9, m))
  .toISOString());
const SAID = 'One page now, as I asked.';

test('the signer is asked, and its words are the confirmation', async () => {
  const order = {};
  await openRead(order, 'sop', CD, 'copywriter', 'Second read: cut it.');
  const asked = [];
  const ask = async (q) => {
    asked.push(q.kind);
    return { verdict: 'approve', reasons: [SAID] };
  };
  assert.equal(await readHeard(order, 'sop', CD, undefined, ask), true);
  assert.deepEqual(asked, ['review']);
  const last = order.talks[0].turns.at(-1);
  assert.deepEqual([last.kind, last.by, last.text], ['confirm', CD, SAID]);
});

test('with no seat to ask, the talk stays open for its closing', async () => {
  const order = {};
  await openRead(order, 'sop', CD, 'copywriter', 'Second read: cut it.');
  assert.equal(await readHeard(order, 'sop', CD), false);
  assert.notEqual(order.talks[0].state, 'confirmed');
});

test('a new version handed in is an event, never the maker\'s word',
  async () => {
    const order = {};
    await openRead(order, 'sop', CD, 'copywriter', 'Second read: cut it.');
    await readHeard(order, 'sop', CD, { settled: true, words: SAID });
    const [, handed] = order.talks[0].turns;
    assert.deepEqual([handed.kind, handed.text],
      ['event', 'A new version of sop was handed in.']);
    assert.ok(!order.talks[0].turns.some((t) => t.kind === 'answer'));
  });

test('a silent colleague is asked once a due time, and the talk is held',
  async () => {
    let asked = 0;
    const run = { talks: [], artifact: 'sop', records: [],
      ask: async () => { asked += 1; return { reasons: [] }; } };
    let at = DUE[0];
    run.now = () => at;
    await raise(run, 'approval-consult', CD, 'copywriter', 'Is it clear?');
    for (at of DUE) {
      await answerOpen(run, run.talks[0]);
      // the same minute again asks nobody
      await answerOpen(run, run.talks[0]);
    }
    assert.equal(asked, 3);
    assert.equal(run.talks[0].state, 'open');
    assert.equal(run.talks[0].turns.length, 1);
  });

test('a verdict with no reasons is silence, not the opener\'s words',
  async () => {
    let asked = 0;
    const run = { talks: [], artifact: 'sop', records: [],
      ask: async () => { asked += 1; return { verdict: 'approve' }; } };
    let at = DUE[0];
    run.now = () => at;
    await raise(run, 'approval-return', CD, 'copywriter', 'Cut it.');
    await answered(run, run.talks[0], 'I cut it.');
    for (at of DUE) {
      await readOpen(run, run.talks[0]);
      await readOpen(run, run.talks[0]);
    }
    assert.equal(asked, 3);
    assert.equal(run.talks[0].state, 'answered');
  });

test('a sign-off record names the talks kept on the document', () => {
  const talk = { id: 'approval-return:website-copy:1', state: 'confirmed' };
  const rec = directorSignOff({ talks: [talk, { id: 'x:sop:1' }] },
    { artifact: 'website-copy', role: CD, round: 1, files: ['a.md'] },
    { version: 1, model: 'stand-in' });
  assert.deepEqual(rec.talks, [talk]);
});

test('a matter handed up is asked in the seat\'s words alone', async () => {
  const run = { talks: [], artifact: 'sop', records: [] };
  await handUp(run, CD, 'managing-director', 'The price is not agreed.');
  assert.equal(run.talks[0].question, 'The price is not agreed.');
});
