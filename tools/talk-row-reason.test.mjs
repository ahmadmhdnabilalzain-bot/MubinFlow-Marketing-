// The step's own reason reaches the door's row through the talk's home.
import assert from 'node:assert/strict';
import test from 'node:test';
import { rowClosed, talkRow } from './lib/talk-row.mjs';
import { atHome, fromList } from './lib/talk-home.mjs';

const talk = { id: 'J1/reply', channel: 'direction', turns: [],
  to: 'copywriter', asker: 'creative-director', state: 'open' };

test('a reason is filed, kept, changed, and goes with the row', () => {
  const order = {};
  const run = (reason) => {
    const talks = atHome([talk], { on: order, job: 'J1',
      ...(reason && { reason }) });
    fromList(talks, talk);
    talkRow(talk);
    assert.equal(order.approvals.length, 1);
    return order.approvals[0];
  };
  const first = run('no client photo');
  assert.match(first.why, /^Talk J1\/reply is held: /);
  assert.match(first.why, /\. no client photo\.$/);
  assert.equal(run().why, first.why);
  assert.match(run('no make is left').why, /\. no make is left\.$/);
  assert.equal(order.approvals[0].why.includes('photo'), false);
  assert.equal(rowClosed(talk), true);
  assert.deepEqual(order.approvals, []);
});

test('the release data and piece a step hands over ride on the row', () => {
  const order = {};
  const run = (more) => {
    const talks = atHome([talk], { on: order, job: 'J1', ...more });
    fromList(talks, talk);
    talkRow(talk);
    assert.equal(order.approvals.length, 1);
    return order.approvals[0];
  };
  run({ data: { verdict: 'v.json' }, piece: 'p1' });
  const kept = run({});
  assert.deepEqual([kept.verdict, kept.piece], ['v.json', 'p1']);
  assert.equal(run({ data: { verdict: 'w.json' } }).verdict, 'w.json');
  assert.equal(order.approvals[0].piece, 'p1');
});
