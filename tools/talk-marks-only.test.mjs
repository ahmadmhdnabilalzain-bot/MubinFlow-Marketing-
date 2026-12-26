// A reply of marks alone is no words, so it confirms nothing (as in
// tools/talk-vague-rulings.test.mjs of the merge-3 line).
import assert from 'node:assert/strict';
import test from 'node:test';
import { jobTalks, ruled } from './lib/had-testkit.mjs';
import { haveOf, settle } from './lib/talks.mjs';

test('a yes with no words but a mark confirms nothing', async () => {
  const t = await settle(jobTalks(), { id: 'J/z', channel: 'app-look',
    opener: 'creative-director', answerer: 'web-developer', about: 'the box',
    answer: 'It fits.', save: () => {}, material: () => 'the box',
    read: async () => ({ settled: false, words: 'It is still cut.' }),
    again: async () => 'It still fits.',
    rule: async () => ruled('Widen the box to 320 pixels.'),
    have: async () => JSON.stringify({ confirmed: true, words: '.' }) })
    .catch((e) => ({ state: e.message }));
  // held for the clock, not thrown and not confirmed
  assert.equal(t.state, 'answered');
  assert.match(t.turns.at(-1).text, /gave no confirmation/);
});

test('marks in any language are no words; a letter or a figure is', () => {
  for (const words of ['.', '...', '!؟', ' - ']) {
    assert.equal(haveOf({ confirmed: true, words }).words, '', words);
  }
  for (const words of ['ok', 'نعم', '320']) {
    assert.equal(haveOf({ confirmed: true, words }).words, words);
  }
});
