// A reply of marks alone is no words, so it confirms nothing (as in
// tools/talk-vague-rulings.test.mjs of the merge-3 line).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { jobTalks, ruled } from './lib/had-testkit.mjs';
import { askerCheck } from './lib/talk-seat.mjs';
import { haveOf, ruleOf, settle } from './lib/talks.mjs';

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

test('a yes of marks alone is no yes where the asker checks the work',
  async () => {
    for (const words of ['...', '—', '\u200f\u061f', ' . ! ']) {
      const t = { id: 'x', asker: 'creative-director', turns: [] };
      const took = await askerCheck(t,
        async () => JSON.stringify({ settled: true, words }), {});
      assert.equal(took, false, JSON.stringify(words));
      assert.ok(t.turns.at(-1).silent, 'it is silence, not a yes or a no');
    }
  });

test('a ruling of marks alone is no ruling', () => {
  assert.equal(ruleOf({ stands: true, words: '...' }), null);
  assert.equal(ruleOf({ stands: false, words: 'Mend it.' }).stands, false);
});

const BLANKS = JSON.parse(fs.readFileSync(new URL(
  './lib/blank-words-cases.json', import.meta.url), 'utf8'));

test('a yes holds a letter or a digit that is really drawn', () => {
  for (const c of BLANKS) {
    assert.equal(haveOf({ confirmed: true, words: c.words }).words !== '',
      c.said, c.name);
  }
});
