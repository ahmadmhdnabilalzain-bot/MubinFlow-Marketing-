// A ruling that does not let the work stand is acted on by new work only
// (lib/talk-ruling.mjs, onNewWork): a refused rewrite holds the talk, is
// tried once more by a later run and is then not bought again.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { onNewWork } from './lib/talk-ruling.mjs';
import { settle, talkProblems } from './lib/talks.mjs';

const world = (rewrite) => {
  const w = { page: 'first', asked: [], talks: [] };
  w.run = () => settle(w.talks, { id: 'copy-review:1',
    channel: 'copy-review', opener: 'creative-director',
    answerer: 'copywriter', about: 'the heading', answer: 'the page',
    spent: true, rule: async () => ruled('Say the hour.', false),
    have: async () => had('I have it.'),
    act: onNewWork(() => w.page, async (order) => {
      w.asked.push(order);
      return rewrite(w);
    }) });
  return w;
};

test('new work carries the ruling out; code states only that fact',
  async () => {
    const w = world((x) => { x.page = 'by 6'; });
    await w.run();
    assert.deepEqual(w.asked, ['Say the hour.']);
    assert.deepEqual(talkProblems(w.talks), []);
    const last = w.talks[0].turns.at(-1);
    assert.deepEqual([last.kind, last.text],
      ['event', 'New work came on the ruling.']);
  });

test('the maker\'s own words are filed beside the new work', async () => {
  const w = world((x) => { x.page = 'by 6'; return 'I put the hour in.'; });
  await w.run();
  const last = w.talks[0].turns.at(-1);
  assert.deepEqual([last.kind, last.by, last.text],
    ['answer', 'copywriter', 'I put the hour in.']);
});

test('nothing new holds the work: one more try, then no more buying',
  async () => {
    const w = world(() => 'I will not.');
    for (let n = 0; n < 4; n += 1) await w.run();
    assert.equal(w.asked.length, 2);
    assert.equal(talkProblems(w.talks).length, 1);
    assert.equal(w.talks[0].acted, undefined);
  });
