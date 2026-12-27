// The maker's answer in an approval talk is the maker's own: its answer
// call's words, never a line the code writes.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { back, ok, run, seats } from './talk-probes/approval-kit.mjs';
import { talkRules } from './lib/talks.mjs';

const WORDS = 'I cut the first line to nine words.';
const answering = (inner, words = WORDS) => async (i) => (
  i.kind === 'answer' ? { words } : inner(i));
const answers = (talks, channel) => talks.filter((t) => t.channel === channel)
  .flatMap((t) => t.turns).filter((x) => x.kind === 'answer')
  .map((x) => x.text);
const CD = 'creative-director';

const left = async (channel, id) => (await talkRules()).marketingTalkOpen(
  { id, channel, client: 'us', opener: CD, to: 'copywriter',
    question: 'Line 1 is long.' }, '2026-12-25T00:00:00.000Z');

for (const channel of ['approval-return', 'second-read']) {
  test(`a ${channel} talk left open is answered by the maker`, async () => {
    const talks = [await left(channel, `${channel}:copy-deliverable:1`)];
    await run({ talks, ask: answering(seats({ [CD]: [ok] })) });
    assert.deepEqual(answers(talks, channel), [WORDS]);
  });
}

test('after a remake the maker says what it did', async () => {
  const talks = [];
  await run({ talks, ask: answering(seats({ [CD]: [back, ok] })) });
  assert.deepEqual(answers(talks, 'approval-return'), [WORDS]);
});

test('after a second read the maker says what it did', async () => {
  const talks = [];
  const road = async () => ({ road: 'another-road', words: 'One page.' });
  await run({ artifact: 'sop', talks, secondRead: road, ask: answering(
    seats({ 'managing-director': [back, back, back, ok] })) });
  assert.deepEqual(answers(talks, 'second-read'), [WORDS]);
});

test('a maker who says nothing has not answered', async () => {
  const talks = [];
  const got = await run({ talks,
    ask: answering(seats({ [CD]: [back, ok] }), '') });
  assert.equal(got.status, 'held');
  assert.equal(got.records.filter((x) => x.kind === 'held').length, 1);
  assert.deepEqual(answers(talks, 'approval-return'), []);
});
