// A ruling that does not let the work stand is acted on by new work only
// (lib/talk-ruling.mjs, onNewWork): a refused rewrite holds the talk, is
// tried once more by a later run and is then not bought again.
import { wordsOf } from './lib/refused-testkit.mjs';
import { noteLine } from './lib/usage-watch.mjs';
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';
import { onNewWork } from './lib/talk-ruling.mjs';
import { LATER, settle, talkProblems } from './lib/talks.mjs';

const world = (rewrite) => {
  const w = { page: 'first', asked: [], talks: jobTalks() };
  w.run = () => settle(w.talks, { id: 'copy-review:1',
    channel: 'copy-review', opener: 'creative-director',
    answerer: 'copywriter', about: 'the heading', answer: 'the page',
    material: () => 'the draft',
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
    assert.deepEqual(w.asked.map(wordsOf), ['Say the hour.']);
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

// a run that dies during the ask leaves what was saved before it
test('the try is on file before the maker is asked, two over all runs',
  async () => {
    let filed = [];
    let asked = 0;
    let dead;
    const run = (talks) => settle(talks, { id: 'copy-review:1',
      channel: 'copy-review', opener: 'creative-director',
      answerer: 'copywriter', about: 'the heading', answer: 'the page',
      spent: true, save: () => { filed = structuredClone(talks); },
      material: () => 'the draft',
      rule: async () => ruled('Say the hour.', false),
      have: async () => had('I have it.'),
      act: onNewWork(() => 'the same', async () => {
        asked += 1;
        dead = structuredClone(filed);
      }) });
    let talks = jobTalks();
    for (let n = 0; n < 4; n += 1) {
      dead = undefined;
      await run(talks);
      // every run is taken for dead at the ask
      talks = jobTalks(structuredClone(dead ?? talks));
    }
    assert.equal(asked, 2);
    assert.equal(talkProblems(talks).length, 1);
  });

// each counted try that fails is named on the talk, for every later run
test('a held talk names what stopped each counted try', async () => {
  const faults = ['OUTAGE 529', 'no readable script'];
  // a paid make sent and broken: each is one of the two counted tries
  const w = world(() => {
    noteLine({ callId: `c${faults.length}`, provider: 'fal' });
    throw new Error(faults.shift());
  });
  await assert.rejects(w.run(), /OUTAGE 529/);
  await assert.rejects(w.run(), /no readable script/);
  for (let n = 0; n < 2; n += 1) await w.run();
  const [why] = talkProblems(w.talks);
  assert.match(why, /try 1: OUTAGE 529; try 2: no readable script/);
});

test('a try whose run stopped is named too', async () => {
  let filed = [];
  let dead;
  const run = (talks) => settle(talks, { id: 'copy-review:1',
    channel: 'copy-review', opener: 'creative-director',
    answerer: 'copywriter', about: 'the heading', answer: 'the page',
    spent: true, save: () => { filed = structuredClone(talks); },
    material: () => 'the draft',
    rule: async () => ruled('Say the hour.', false),
    have: async () => had('I have it.'),
    act: onNewWork(() => 'the same', async () => {
      dead = structuredClone(filed);
    }) });
  await run(jobTalks());
  assert.match(talkProblems(dead)[0], /try 1: the run stopped during it/);
});

test('a ruler not ready is not an unread ruling', async () => {
  const talks = jobTalks();
  const run = () => settle(talks, { id: 'copy-review:1',
    channel: 'copy-review', opener: 'creative-director',
    answerer: 'copywriter', about: 'the heading', answer: 'the page',
    material: () => 'the draft',
    spent: true, rule: async () => LATER,
    have: async () => had('I have it.') });
  for (let n = 0; n < 4; n += 1) await run();
  assert.equal(talks[0].turns.filter((x) => x.by === talks[0].ruler).length,
    0);
});
