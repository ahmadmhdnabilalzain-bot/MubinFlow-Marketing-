// A talk held while the seats of its "stands" stay silent is told by the
// row the one door files: the order's clock is marked to come back to it,
// and the count of times it went up rises each day after the last asking.
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { atHome, fromList } from './lib/talk-home.mjs';
import { talkRow } from './lib/talk-row.mjs';
import { ASKS } from './lib/lift-words.mjs';

const DAY = 86_400_000;
const talk = (more) => ({ id: 'copy-review:p1', channel: 'copy-review',
  asker: 'creative-director', to: 'copywriter', state: 'confirmed',
  stands: true, lifted: false, ruler: 'managing-director',
  question: 'The opening is heavy.', turns: [], ...more });
const silent = (days) => ({ liftWaits: true, lifting: { own: { asked: ASKS,
  since: Date.now() - days * DAY - 1000 }, second: {} } });

function filed(order, t) {
  const talks = atHome([t], { on: order, job: 'J-1' });
  fromList(talks, t);
  talkRow(t);
  return order.approvals.filter((r) => r.kind === 'held');
}

test('one row, on the clock, raised for each silent day', () => {
  const order = {};
  let rows = filed(order, talk(silent(0)));
  assert.equal(rows.length, 1);
  assert.equal(rows[0].clock, true);
  assert.equal(rows[0].handUp, undefined);
  for (const day of [1, 2]) {
    rows = filed(order, talk(silent(day)));
    assert.equal(rows.length, 1);
    assert.equal(rows[0].handUp, day);
  }
});

test('a seat that answered hard takes the clock mark off', () => {
  const order = {};
  filed(order, talk(silent(0)));
  const rows = filed(order, talk({ notLifted: 'a finding is claim' }));
  assert.equal(rows.length, 1);
  assert.equal(rows[0].clock, undefined);
});
