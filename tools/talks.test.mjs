import test from 'node:test';
import assert from 'node:assert/strict';
import { settle, talkProblems } from './lib/talks.mjs';

const spec = (over = {}) => ({ id: 'k1', channel: 'x',
  opener: 'creative-director', answerer: 'copywriter', about: 'the words',
  answer: 'v1', read: async () => ({ settled: true, words: 'Taken.' }),
  again: async () => 'v2', rule: async () => 'Use v1.',
  have: async () => 'I have it.', ...over });
const never = async () => ({ settled: false, words: 'Still not.' });
const boom = async () => { throw new Error('lost run'); };

test('a talk is confirmed by the opener own verdict, never by code',
  async () => {
    const talks = [];
    const seen = [];
    await settle(talks, spec({ read: async (t, answer) => {
      seen.push(answer);
      return { settled: true, words: 'Taken.' };
    } }));
    assert.deepEqual(seen, ['v1']);
    assert.equal(talks[0].state, 'confirmed');
    assert.deepEqual(talkProblems(talks), []);
  });

test('a seat that fails leaves the talk open, and it blocks', async () => {
  const talks = [];
  await assert.rejects(settle(talks, spec({ read: boom })), /lost run/);
  assert.equal(talks[0].state, 'answered');
  assert.match(talkProblems(talks)[0], /k1.*not confirmed/);
});

test('a lost run is taken up from where it stopped', async () => {
  const talks = [];
  await assert.rejects(settle(talks, spec({ read: boom })));
  await settle(talks, spec());
  assert.equal(talks.length, 1);
  assert.equal(talks[0].state, 'confirmed');
});

test('a verdict that is not a yes or no confirms nothing', async () => {
  const talks = [];
  await assert.rejects(settle(talks, spec({ read: async () => ({}) })),
    /settled/);
  assert.notEqual(talks[0].state, 'confirmed');
});

test('three rounds go up, and each side confirms the ruling itself',
  async () => {
    const talks = [];
    const had = [];
    await settle(talks, spec({ read: never,
      have: async (who) => { had.push(who); return 'Have it.'; } }));
    assert.equal(talks[0].state, 'confirmed');
    assert.equal(talks[0].turns.filter((x) => x.kind === 'again').length, 3);
    assert.ok(talks[0].ruler);
    assert.deepEqual(had.sort(), ['copywriter', 'creative-director']);
  });

test('a talk opens only between agents on the roster', async () => {
  for (const over of [{ opener: 'reviewer' }, { answerer: 'maker' }]) {
    const talks = [];
    await assert.rejects(settle(talks, spec(over)), /not on the roster/);
    assert.equal(talks.length, 0);
  }
});
