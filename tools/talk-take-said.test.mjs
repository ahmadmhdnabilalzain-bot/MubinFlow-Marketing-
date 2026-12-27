// The maker's report on ruled work: a yes among other words is not read,
// so it is asked again; a plain "I cannot" is still a refusal.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { workOf } from './lib/talk-take.mjs';

const YES = '{"takes":true,"words":"I redo the headline."}';

test('a report is read from the object alone', () => {
  assert.deepEqual(workOf(YES), { takes: true,
    words: 'I redo the headline.' });
});

test('a yes among other words is silence, to be asked again', () => {
  for (const reply of [`Here is my answer: ${YES}`,
    `I could not see it: ${YES}`]) {
    assert.deepEqual(workOf(reply), { takes: false, words: '' }, reply);
  }
});

test('plain words and no object are the maker\'s refusal', () => {
  assert.deepEqual(workOf('I cannot do that.'),
    { takes: false, words: 'I cannot do that.' });
});
