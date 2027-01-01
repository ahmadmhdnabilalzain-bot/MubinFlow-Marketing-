// LEDGER 5df: a maker does not refuse a ruling. Its "no" over the work is
// a question: the manager answers it, and the maker is asked again.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';
import { newWords } from './lib/talk-maker.mjs';
import { TAKE_ASK } from './lib/talk-take.mjs';
import { settle, talkProblems } from './lib/talks.mjs';

const ASKS = '{"confirmed":false,"words":"Which hour: baked or sold?"}';

const run = (replies) => {
  const talks = jobTalks();
  const tasks = [];
  let piece = 'v1';
  let rules = 0;
  const act = newWords({ first: 'Draft.', save: () => {},
    work: () => piece,
    ask: async (task) => {
      tasks.push(task);
      const reply = replies.shift() ?? ASKS;
      if (reply !== ASKS) piece = 'v2';
      return reply;
    },
    check: async () => '{"settled":true,"words":"The hour is there."}' });
  const spec = { id: 'x/1', channel: 'direction', opener: 'copywriter',
    answerer: 'creative-director', about: 'Is it usable?', answer: 'Draft.',
    read: async () => ({ settled: false, words: 'The hour is missing.' }),
    again: async () => 'Still no hour.', act, material: () => piece,
    rule: async () => {
      rules += 1;
      return ruled(rules > 1 ? 'The hour it left the oven.'
        : 'Say the hour.', false);
    },
    have: async () => had('I have it.') };
  return { talks, tasks, rules: () => rules,
    done: () => settle(talks, spec) };
};

test('a maker\'s question is answered and the maker asked again',
  async () => {
    const w = run([ASKS, had('I say the hour it left the oven.')]);
    const talk = await w.done();
    assert.ok(talk.acted !== undefined, talkProblems(w.talks)[0]);
    assert.equal(w.rules(), 2);
    assert.match(w.tasks[1], /left the oven/);
  });

test('the same question again rests on one row', async () => {
  const w = run([ASKS, ASKS]);
  await w.done().catch(() => {});
  assert.equal(w.rules(), 2);
  assert.equal(w.tasks.length, 2);
  assert.match(talkProblems(w.talks)[0], /baked or sold\?/);
});

test('no ask over ruled work offers a refusal', () => {
  assert.doesNotMatch(TAKE_ASK, /will not/);
});
