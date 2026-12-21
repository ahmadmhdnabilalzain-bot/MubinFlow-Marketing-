// The one client approval (W-SITE-DOCS): all waiting documents in one
// step, each at its exact version; a remade one is asked again alone; a
// page that showed an older version is refused.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siteApproval, staleShown } from './lib/site-approval.mjs';

const wait = (artifact, version = 1) => ({ artifact, version, doc: 'd' });

test('the three wait as one step; none is marked approved', () => {
  const order = { signed: [], awaiting: [wait('website-brief'),
    wait('arabic-brand-sheet'), wait('website-copy')] };
  const step = siteApproval(order);
  assert.equal(step.due.length, 3);
  assert.deepEqual([step.blocked, step.approved, order.signed],
    [[], [], []]);
});

test('a change to one re-asks that one only', () => {
  const step = siteApproval({ signed: ['website-brief',
    'arabic-brand-sheet'], awaiting: [wait('website-copy', 2)] });
  assert.deepEqual(step.due.map((d) => [d.artifact, d.version]),
    [['website-copy', 2]]);
  assert.deepEqual(step.approved, ['website-brief', 'arabic-brand-sheet']);
});

test('a document not yet waiting holds the step', () => {
  const step = siteApproval({ signed: [],
    awaiting: [wait('website-brief')] });
  assert.deepEqual(step.blocked, ['arabic-brand-sheet', 'website-copy']);
});

test('a version the page did not show is refused', () => {
  const step = { due: [wait('website-copy', 2)] };
  assert.deepEqual(staleShown(step, undefined), []);
  assert.deepEqual(staleShown(step, 'website-copy=2'), []);
  assert.match(staleShown(step, 'website-copy=1').join(), /signoff-stale/);
  assert.match(staleShown(step, '').join(), /signoff-stale/);
});
