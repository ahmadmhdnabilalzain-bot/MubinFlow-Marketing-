// A ruling is never marked acted on without a trace of what happened.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';
import { reviewTalk } from './lib/picture-talk.mjs';
import { settle, talkProblems } from './lib/talks.mjs';
import { reasked } from './lib/talk-held.mjs';

const spec = (over = {}) => ({ id: 'k1', channel: 'x',
  opener: 'creative-director', answerer: 'copywriter', about: 'the words',
  answer: 'v1', read: async () => ({ settled: false, words: 'Still not.' }),
  material: () => 'the draft',
  again: async () => 'v2', rule: async () => ruled('Cut it.', false),
  have: async () => had('I have it.'), ...over });
const events = (t) => t.turns.filter((x) => x.kind === 'event')
  .map((x) => x.text);

test('a ruling that stops the work is kept stopped, never acted',
  async () => {
    const talks = jobTalks();
    await settle(talks, spec({ act: null }));
    assert.ok(talks[0].stopped);
    assert.equal(talks[0].acted, undefined);
    assert.match(events(talks[0]).at(-1), /ruling stopped this work/);
  });

test('a maker that returns nothing is asked once more, then it stops',
  async () => {
    const talks = jobTalks();
    let asked = 0;
    const nothing = spec({ act: async () => { asked += 1; } });
    await assert.rejects(settle(talks, nothing), /did not act/);
    assert.equal(asked, 2);
    assert.equal(talks[0].acted, undefined);
    assert.equal(talkProblems(talks).length, 1);
    await settle(talks, spec({ act: async () => 'Cut.' }));
    assert.ok(talks[0].acted);
    assert.deepEqual(talkProblems(talks), []);
  });

/** The clock's wake of the silent manager, their time come. */
const woken = (t, talks) => {
  t.mock.timers.tick(12 * 60 * 60_000);
  talks[0] = reasked(talks[0], new Date().toISOString());
};

test('a ruling with no flag is paid for once a pass, on record',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const talks = jobTalks();
    let bought = 0;
    let saved;
    const bare = spec({ rule: async () => { bought += 1; return 'Cut.'; },
      save: () => { saved = structuredClone(talks); } });
    await assert.rejects(settle(talks, bare), /no ruling of stands/);
    assert.equal(bought, 1);
    const kept = jobTalks(structuredClone(saved));
    await assert.rejects(settle(kept, bare), /a person/);
    await assert.rejects(settle(kept, bare), /a person/);
    assert.equal(bought, 1, 'a later run buys nothing');
    woken(t, kept);
    await assert.rejects(settle(kept, bare), /no ruling of stands/);
    assert.equal(bought, 2, 'the clock has it asked again');
  });

test('a run lost between two asks is no answer', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const talks = jobTalks();
  let bought = 0;
  const rule = async () => {
    bought += 1;
    if (bought === 2) throw new Error('lost');
    return 'Cut.';
  };
  const go = () => settle(talks, spec({ rule }));
  await assert.rejects(go(), /no ruling of stands/);
  woken(t, talks);
  await assert.rejects(go(), /lost/);
  woken(t, talks);
  await assert.rejects(go(), /no ruling|a person/);
  assert.equal(bought, 3, 'the lost call was not an answer');
  await assert.rejects(go(), /a person/);
  assert.equal(bought, 3);
});
