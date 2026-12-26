// A rating file of other concepts reports only that: were its low pairs
// listed too, the run that rates the new five would never be paid for.
import assert from 'node:assert/strict';
import test from 'node:test';
import { judgeProblems } from './lib/concept-distinct-judge.mjs';
import { onlyJudgeLeft } from './lib/concept-gates.mjs';

test('ratings of other concepts hold nothing against these', () => {
  const file = JSON.stringify({ fingerprint: 'old', pairs: [
    { a: 'one', b: 'two', difference: 2, reason: 'one story twice' }] });
  const faults = judgeProblems('d.json', () => file,
    [{ id: 'one' }, { id: 'two' }], 'new');
  assert.equal(faults.length, 1, faults.join('\n'));
  assert.match(faults[0], /rated other concepts/);
  assert.equal(onlyJudgeLeft(faults), true);
});
