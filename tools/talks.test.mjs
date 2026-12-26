import test from 'node:test';
import assert from 'node:assert/strict';
import { LATER, settle, talkProblems } from './lib/talks.mjs';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';

const spec = (over = {}) => ({ material: () => 'the draft',
  id: 'k1', channel: 'x',
  opener: 'creative-director', answerer: 'copywriter', about: 'the words',
  answer: 'v1', read: async () => ({ settled: true, words: 'Taken.' }),
  again: async () => 'v2', rule: async () => ruled('Use v1.'),
  have: async () => had('I have it.'), ...over });
const never = async () => ({ settled: false, words: 'Still not.' });
const boom = async () => { throw new Error('lost run'); };

test('a talk is confirmed by the opener own verdict, never by code',
  async () => {
    const talks = jobTalks();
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
  const talks = jobTalks();
  await assert.rejects(settle(talks, spec({ read: boom })), /lost run/);
  assert.equal(talks[0].state, 'answered');
  assert.match(talkProblems(talks)[0], /k1.*not confirmed/);
});

test('a lost run is taken up from where it stopped', async () => {
  const talks = jobTalks();
  await assert.rejects(settle(talks, spec({ read: boom })));
  await settle(talks, spec());
  assert.equal(talks.length, 1);
  assert.equal(talks[0].state, 'confirmed');
});

test('a verdict that is not a yes or no confirms nothing', async () => {
  const talks = jobTalks();
  await assert.rejects(settle(talks, spec({ read: async () => ({}) })),
    /settled/);
  assert.notEqual(talks[0].state, 'confirmed');
});

test('three rounds go up, and each side confirms the ruling itself',
  async () => {
    const talks = jobTalks();
    const asked = [];
    await settle(talks, spec({ read: never,
      have: async (who) => { asked.push(who); return had('Have it.'); } }));
    assert.equal(talks[0].state, 'confirmed');
    assert.equal(talks[0].turns.filter((x) => x.kind === 'again').length, 3);
    assert.ok(talks[0].ruler);
    assert.deepEqual(asked.sort(), ['copywriter', 'creative-director']);
  });

test('a talk opens only between agents on the roster', async () => {
  for (const over of [{ opener: 'reviewer' }, { answerer: 'maker' }]) {
    const talks = jobTalks();
    await assert.rejects(settle(talks, spec(over)), /not on the roster/);
    assert.equal(talks.length, 0);
  }
});

test('new points under a confirmed id get a talk of their own', async () => {
  const talks = jobTalks();
  let asked = 0;
  const read = async () => {
    asked += 1;
    return { settled: true, words: 'Taken.' };
  };
  await settle(talks, spec({ read }));
  await settle(talks, spec({ read }));
  assert.equal(talks.length, 1);
  await settle(talks, spec({ read, about: 'new points' }));
  const last = await settle(talks, spec({ read, about: 'new points',
    answer: 'v3' }));
  assert.deepEqual(talks.map((t) => t.id), ['k1', 'k1#2', 'k1#3']);
  assert.equal(asked, 3);
  assert.equal(last.id, 'k1#3');
});

test('a move not yet made keeps the talk, saved and holding', async () => {
  const talks = jobTalks();
  const saved = [];
  const later = spec({ answer: undefined, again: async () => LATER,
    save: async () => saved.push(talks[0].state) });
  const t = await settle(talks, later);
  assert.equal(t.state, 'open');
  assert.deepEqual(saved, ['open']);
  assert.match(talkProblems(talks)[0], /not confirmed/);
  await settle(talks, spec({ answer: undefined, read: never,
    rule: async () => LATER }));
  assert.ok(talks[0].ruler);
  assert.equal(talks.length, 1);
  assert.notEqual(talks[0].state, 'confirmed');
});

test('a record with no talks at all is a problem, not a pass', () => {
  for (const none of [undefined, null]) {
    assert.match(talkProblems(none)[0], /no talks on the record/);
  }
  assert.deepEqual(talkProblems([]), []);
});

test('talks opened side by side each keep their own place', async () => {
  const talks = jobTalks();
  const open = (id) => settle(talks, { id, channel: 'cards-review',
    opener: 'graphic-designer', answerer: 'copywriter', about: id,
    answer: 'done', read: () => ({ settled: true, words: `ok ${id}` }) });
  await Promise.all(['one', 'two', 'three'].map(open));
  assert.deepEqual(talks.map((t) => [t.id, t.state]), [['one', 'confirmed'],
    ['two', 'confirmed'], ['three', 'confirmed']]);
});
