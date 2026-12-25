// The signer of a made document confirms its second read in its own
// words: code never writes them from the document's status.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import 'tsx';
import { openRead, readHeard } from './lib/second-read.mjs';

const CD = 'creative-director';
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
