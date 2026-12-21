// LEDGER 4xu: on an owner-judged order the concepts go to the owner in
// writing first; no preview (picture) is made until the owner names
// which concepts to make, through owner-pick.
import test from 'node:test';
import assert from 'node:assert/strict';
import { previewStartProblems } from './lib/make-rules.mjs';
import {
  ownerPickProblems, ownerPickedIds,
} from './lib/owner-pick.mjs';

const five = ['council-1', 'council-2', 'council-3', 'council-4',
  'council-5'].map((id) => ({ id, status: 'approved' }));
const filed = { records: [{ artifact: 'website-concept' }] };

test('an owner order blocks the preview until a pick is recorded', () => {
  const order = { ...filed, judgeBy: 'owner' };
  assert.match(previewStartProblems(order, 'concept-preview').join(' '),
    /owner.*pick/i);
  const picked = { ...order, ownerPick: { ids: ['council-2'], by: 'x' } };
  assert.deepEqual(previewStartProblems(picked, 'concept-preview'), []);
});

test('an order without judgeBy is not blocked', () => {
  assert.deepEqual(previewStartProblems(filed, 'concept-preview'), []);
});

test('only the picked concepts are made', () => {
  const o = { judgeBy: 'owner', ownerPick: { ids: ['council-2',
    'council-4'] } };
  assert.deepEqual(ownerPickedIds(o, five).map((c) => c.id),
    ['council-2', 'council-4']);
  assert.equal(ownerPickedIds({}, five).length, 5);
});

test('a pick names concepts of the document and who picked', () => {
  assert.deepEqual(ownerPickProblems(five, { ids: ['council-1'] }, 'x'),
    []);
  assert.match(ownerPickProblems(five, { ids: ['council-9'] }, 'x')
    .join(' '), /council-9/);
  assert.match(ownerPickProblems(five, { ids: [] }, 'x').join(' '),
    /at least one/);
  assert.match(ownerPickProblems(five, { ids: ['council-1'] }, '')
    .join(' '), /--by/);
});
