import assert from 'node:assert/strict';
import { ruled, jobTalks } from './lib/had-testkit.mjs';
import { test } from 'node:test';
import { haveOf, LATER, settle, talkProblems } from './lib/talks.mjs';

const no = JSON.stringify({ confirmed: false, words: 'I do not accept.' });
const yes = JSON.stringify({ confirmed: true, words: 'I will do it.' });

/** A talk already with the manager, both sides answering `replies`. */
const run = (talks, replies, seen = []) => settle(talks, { id: 'J/x',
  channel: 'app-look', opener: 'creative-director',
  answerer: 'web-developer', about: 'The text is cut off.',
  answer: 'It fits.', save: () => {},
  read: async () => ({ settled: false, words: 'It is still cut.' }),
  again: async () => 'It still fits.',
  material: () => 'the draft',
  rule: async () => ruled('Widen the box.'),
  have: async (who, t) => {
    seen.push({ who, t });
    return replies.length > 1 ? replies.shift() : replies[0];
  } });

test('a no twice keeps the talk open and holds the work', async () => {
  const talks = jobTalks();
  const seen = [];
  const t = await run(talks, [no], seen);
  assert.notEqual(t.state, 'confirmed');
  // each side: its question is answered and it is asked at once; the very
  // same words again wait, and never keep the other side from its turn
  assert.deepEqual(seen.map((x) => x.who), ['creative-director',
    'creative-director', 'web-developer', 'web-developer']);
  assert.match(seen[1].t.answer, /The manager answers: Widen the box\./);
  assert.equal(talkProblems(talks).length, 1);
  assert.ok(!t.turns.some((x) => x.kind === 'confirm'));
});

test('a no then a yes is confirmed, the no kept', async () => {
  const t = await run(jobTalks(), [no, yes, yes]);
  assert.equal(t.state, 'confirmed');
  assert.ok(t.turns.some((x) => x.text === 'I do not accept.'));
});

test('plain words with no flag close nothing', async () => {
  const t = await run(jobTalks(), ['I do not accept this.']);
  assert.notEqual(t.state, 'confirmed');
});

test('a yes with no words closes nothing; an object is read alike', () => {
  assert.equal(haveOf({ confirmed: true }).words, '');
  assert.equal(haveOf({ confirmed: 'true', words: 'x' }).confirmed, false);
  assert.equal(haveOf(yes).confirmed, true);
  assert.equal(LATER, null);
});
