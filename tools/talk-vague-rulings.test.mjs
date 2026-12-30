// The meaning of a ruling is checked by the one who must act on it: the
// ask names the test, and a side that cannot act without guessing sends
// the ruling back to the manager. Code refuses only a ruling with no
// words or one that repeats the question. A scripted seat stands in for
// the model's judgement here: this shows the road, not the judgement.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ruled } from './lib/had-testkit.mjs';
import { atHome } from './lib/talk-home.mjs';
import { HAVE_ASK, ruleOf, settle, talkRules } from './lib/talks.mjs';

const VAGUE = ['better better', 'redo redo', 'wow wow', 'none, none',
  'do better', 'I don’t like it', 'make it pop', 'something different',
  'no change', 'tighten it up', 'polish it', 'change it', 'different',
  'see above', 'same as above', 'as above', 'x', 'أفضل', 'لا شيء',
  'not good enough', 'up to you', 'whatever works', 'as you see fit'];
const ABOUT = 'The text is cut off.';
// every talk is filed under its job, so a held one has somewhere to tell
const filed = () => atHome([], { on: {}, job: 'J1' });
const unclear = JSON.stringify({ confirmed: false,
  words: 'I cannot do this without guessing: what exactly changes?' });

test('the ask of every side names the test', () => {
  assert.match(HAVE_ASK, /can you do this without guessing\?/i);
  assert.match(HAVE_ASK, /exactly what you will change and how/);
});

for (const vague of VAGUE) {
  test(`"${vague}" leads to no work and back to the manager`, async () => {
    const rulings = [], shown = [];
    const t = await settle(filed(), { id: 'J/x', channel: 'app-look',
      opener: 'creative-director', answerer: 'web-developer',
      about: ABOUT, answer: 'It fits.', save: () => {},
      material: () => 'the page',
      read: async () => ({ settled: false, words: 'It is still cut.' }),
      again: async () => 'It still fits.',
      rule: async (x) => { rulings.push(x); return ruled(vague, false); },
      have: async (who, x) => { shown.push(x.answer); return unclear; } });
    assert.notEqual(t.state, 'confirmed');
    assert.equal(rulings.length, 2);
    assert.match(shown.at(-1), /You asked: I cannot do this/);
    assert.ok(!t.turns.some((x) => x.kind === 'confirm'));
  });
}

test('an echoed ruling is counted and not bought for ever', async () => {
  let bought = 0;
  await assert.rejects(settle(filed(), { id: 'J/e', channel: 'app-look',
    opener: 'creative-director', answerer: 'web-developer', about: ABOUT,
    answer: 'It fits.', save: () => {}, material: () => 'the page',
    read: async () => ({ settled: false, words: 'It is still cut.' }),
    again: async () => 'It still fits.',
    rule: async () => { bought += 1; return ruled(ABOUT, false); },
    have: async () => unclear }));
  assert.ok(bought > 0 && bought <= 3, String(bought));
});

test('a ruling with no words, or the question again, is none', async () => {
  for (const words of ['.', '?!', '— —', '...']) {
    assert.equal(ruleOf({ stands: false, words }), null);
  }
  const r = await talkRules();
  const t = r.marketingTalkOpen({ id: 'J/y', client: 'demo-client',
    channel: 'app-look', opener: 'creative-director', to: 'web-developer',
    question: ABOUT }, '2026-12-26T00:00:00.000Z');
  const up = { ...t, ruler: 'managing-director' };
  const rule = (words) => r.marketingTalkRule(up, 'managing-director',
    words, '2026-12-26T00:01:00.000Z', false).ok;
  for (const same of [ABOUT, 'the text is cut off', '.', '  ']) {
    assert.equal(rule(same), false, same);
  }
  assert.equal(rule('Widen the box to 320 pixels.'), true);
});
