// mendTalk after a ruling against the work: the maker is given the
// ruling's words, the same version again is no act, and a run that died
// while the maker worked asks it again.
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';
import { mendTalk } from './lib/talk-seats.mjs';
import { talkProblems } from './lib/talks.mjs';

const ORDER = 'Make the button visible.';
const up = { rule: async () => ruled(ORDER, false),
  have: async () => had('I have it.'),
  holds: async () => 'The button is still hidden.',
  reread: async () => ({ settled: true, words: 'It reads right.' }) };

function world(remake) {
  const w = { talks: jobTalks(), asked: [] };
  w.run = () => mendTalk(w.talks, { id: 'J/screens', channel: 'app-look',
    opener: 'creative-director', answerer: 'graphic-designer',
    points: ['the button is hidden'], spent: true,
    look: async () => ['the button is hidden'], up,
    remake: async (list) => {
      w.asked.push(list.join(' | '));
      return remake(w);
    } });
  return w;
}

test('the ruled maker is given the ruling, and new work meets it',
  async () => {
    const w = world(() => ({ version: 'v2', file: 'screens' }));
    await w.run();
    assert.match(w.asked.at(-1), /Make the button visible\./);
    assert.deepEqual(talkProblems(w.talks), []);
  });

test('the version already filed again holds the talk', async () => {
  const w = world(() => ({ version: 'v1', file: 'screens' }));
  const rounds = () => mendTalk(w.talks, { id: 'J/screens',
    channel: 'app-look', opener: 'creative-director',
    answerer: 'graphic-designer', points: ['the button is hidden'], up,
    look: async () => ['the button is hidden'],
    remake: async () => ({ version: 'v1', file: 'screens' }) });
  await rounds();
  await rounds();
  assert.ok(w.talks[0].turns.some((t) => t.kind === 'ruling'));
  assert.equal(talkProblems(w.talks).length, 1);
  assert.equal(w.talks[0].acted, undefined);
});

test('died while the ruled maker worked: it is asked again', async () => {
  let n = 0;
  const w = world(() => {
    n += 1;
    if (n === 1) throw new Error('the run died');
    return { version: 'v2', file: 'screens' };
  });
  await assert.rejects(w.run(), /the run died/);
  await w.run();
  assert.equal(w.asked.length, 2);
  assert.deepEqual(talkProblems(w.talks), []);
});

test('a ruled maker that dies every run is asked twice, no more',
  async () => {
    const w = world(() => { throw new Error('the run died'); });
    for (let n = 0; n < 4; n += 1) await w.run().catch(() => {});
    assert.equal(w.asked.length, 2);
    assert.equal(talkProblems(w.talks).length, 1);
  });

test('a ruled mend that returns no version holds the talk', async () => {
  const w = world(() => 'I moved it.');
  await w.run().catch(() => {});
  assert.equal(talkProblems(w.talks).length, 1);
  assert.equal(w.talks[0].acted, undefined);
});
