import { test } from 'node:test';
import assert from 'node:assert/strict';
import { score, weigh } from './mqm-score.mjs';

test('weights: level 2 is major 5, level 4 minor 1, level 5 zero', () => {
  assert.equal(weigh({ level: 2 }), 5);
  assert.equal(weigh({ level: 4 }), 1);
  assert.equal(weigh({ level: 5 }), 0);
  const s = score([{ level: 2 }, { level: 4 }, { level: 4 }], 500);
  assert.equal(s.total, 7);
  assert.equal(s.per1000, 14);
  assert.equal(s.pass, true);
});

test('edge: level 1 blocks; limit trips; zero words throws', () => {
  assert.equal(score([{ level: 1 }], 100000).pass, false);
  const two = [{ level: 4 }, { level: 4 }];
  assert.equal(score(two, 100, { limit: 10 }).over, true);
  assert.equal(weigh({ level: 4, kind: 'punctuation' }), 0.1);
  assert.equal(weigh({ level: 3, kind: 'nontranslation' }), 25);
  assert.throws(() => score([], 0));
  assert.throws(() => weigh({ level: 6 }));
});
