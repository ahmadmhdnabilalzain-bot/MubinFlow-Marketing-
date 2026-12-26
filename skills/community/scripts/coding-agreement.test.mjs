import test from 'node:test';
import assert from 'node:assert/strict';
import { agreement, worstPairs } from './coding-agreement.mjs';

const mk = (pairs) => pairs.map(([a, b], i) => ({ id: `c${i}`, a, b }));

test('perfect agreement over 60 items passes', () => {
  const items = mk(Array.from({ length: 60 }, (_, i) =>
    (i % 2 ? ['question', 'question'] : ['complaint', 'complaint'])));
  const r = agreement(items);
  assert.equal(r.observed, 1);
  assert.equal(r.kappa, 1);
  assert.deepEqual(r.flags, []);
});

test('half disagreement flags kappa and names the confusion', () => {
  const items = mk(Array.from({ length: 60 }, (_, i) =>
    (i % 2 ? ['question', 'complaint'] : ['complaint', 'complaint'])));
  const r = agreement(items);
  assert.ok(r.kappa < 0.6);
  assert.ok(r.flags.some((f) => f.includes('code book')));
  assert.equal(worstPairs(items)[0][0], 'complaint / question');
});

test('edge: empty sample and single-label sample do not crash', () => {
  assert.deepEqual(agreement([]).flags, ['no items']);
  const one = agreement(mk(Array(60).fill(['spam', 'spam'])));
  assert.equal(one.kappa, null);
  assert.ok(one.flags.some((f) => f.includes('undefined')));
});
