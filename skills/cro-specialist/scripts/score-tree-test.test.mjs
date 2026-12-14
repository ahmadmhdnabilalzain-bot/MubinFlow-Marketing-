import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreTask, scoreTree } from './score-tree-test.mjs';

const mk = (good, bad, direct = true) => [
  ...Array.from({ length: good }, () => (
    { path: 'services/implants', firstClick: 'services', direct })),
  ...Array.from({ length: bad }, () => (
    { path: 'about/team', firstClick: 'about', direct: false })),
];
const task = (responses) => ({ id: 't1', correct: ['services/implants'],
  responses });

test('a strong task passes with no flags', () => {
  const r = scoreTask(task(mk(18, 2)));
  assert.equal(r.success, 0.9);
  assert.deepEqual(r.flags, []);
});

test('a weak task is flagged below 80 percent', () => {
  const r = scoreTask(task(mk(12, 8)));
  assert.ok(r.flags.includes('success below 80 percent'));
});

test('edge: exactly 80 percent passes; 15 responses is enough', () => {
  const r = scoreTask(task(mk(12, 3)));
  assert.equal(r.success, 0.8);
  assert.deepEqual(r.flags, []);
});

test('edge: success without directness is a relabel flag', () => {
  const r = scoreTask(task(mk(16, 4, false)));
  assert.ok(r.flags.includes('found by wandering: relabel'));
  assert.deepEqual(scoreTree({ tasks: [task(mk(14, 0))] }).failing, ['t1']);
});
