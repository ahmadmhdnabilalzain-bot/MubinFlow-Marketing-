// A manager's answer to a question on the ruling is the ruling as it now
// is (the lead on LEDGER 5dp): its "stands" counts, and both sides confirm
// what finally holds.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { settle, talkProblems } from './lib/talks.mjs';

const ASK = '{"confirmed":false,"words":"Which hour?"}';

/** `rulings`: [words, stands] in turn; `asks`: who asks, how many times. */
async function run(rulings, asks, times = 1) {
  const talks = [];
  const acted = [];
  const heard = [];
  const seen = [];
  let n = 0;
  const left = { ...asks };
  const spec = { id: 'x/1', channel: 'direction',
    opener: 'copywriter', answerer: 'creative-director', about: 'Usable?',
    answer: 'Draft.', again: async () => 'Still.', save: () => {},
    read: async () => ({ settled: false, words: 'No hour.' }),
    material: () => 'the draft',
    // no more rulings given: the manager says nothing
    rule: async (t) => {
      seen.push(String(t.answer));
      return rulings[n] ? ruled(...rulings[n++]) : '{"words":""}';
    },
    have: async (who, t) => {
      heard.push([who, t.answer]);
      if (left[who] > 0) { left[who] -= 1; return ASK; }
      return had('I have it.');
    },
    act: async (order) => { acted.push(order); return 'Done as ruled.'; } };
  // the same command run again, as a silent seat is asked on a later run
  for (let i = 0; i < times; i += 1) await settle(talks, spec);
  return { t: talks[0], acted, heard, seen };
}

const confirms = (t) => {
  const last = t.turns.findLastIndex((x) => x.kind === 'ruling');
  return t.turns.slice(last + 1).filter((x) => x.kind === 'confirm')
    .map((x) => x.by).sort();
};
const BOTH = ['copywriter', 'creative-director'];

const TAKE = 'do you take your earlier decision back?';
const asksOf = (heard) => heard.join('\n');

test('"stands" to a question lifts nothing by itself: asked once',
  async () => {
    const { t, acted, seen } = await run([['Say the hour.', false],
      ['It stands.', true], ['No: my decision is what stands.', false]],
    { copywriter: 1 });
    assert.ok(asksOf(seen.slice(2)).includes(TAKE), 'asked once');
    for (const part of ['Say the hour.', 'Which hour?', 'It stands.']) {
      assert.ok(seen[2].includes(part), part);
    }
    assert.equal(t.stands, false);
    assert.equal(acted.length, 1, 'the work is reworked');
    assert.deepEqual(confirms(t), BOTH);
  });

test('an express take-back lifts it, written as an event, both confirm',
  async () => {
    const { t, acted } = await run([['Say the hour.', false],
      ['It stands after all.', true], ['I take it back: it is there.', true]],
    { copywriter: 1 });
    assert.equal(t.stands, true);
    assert.deepEqual(acted, []);
    assert.ok(t.turns.some((x) => x.kind === 'event'
      && /took the earlier decision back/.test(x.text)));
    assert.deepEqual(confirms(t), BOTH);
  });

test('silence on the take-back holds the talk for the clock', async () => {
  const { t, acted } = await run([['Say the hour.', false],
    ['It stands.', true]], { copywriter: 1 }, 4);
  assert.notEqual(t.state, 'confirmed');
  assert.equal(t.stands, false);
  assert.ok(t.turns.at(-1).silent, 'the clock wakes it');
  assert.deepEqual(acted, []);
});

test('taken back and then ruled again: the whole ruling is followed',
  async () => {
    const { t, acted, heard } = await run([['Say the hour.', false],
      ['It stands.', true], ['I take it back.', true],
      ['No: say the hour.', false]],
    { copywriter: 1, 'creative-director': 1 });
    assert.equal(t.stands, false);
    assert.equal(acted.length, 1);
    for (const part of ['Say the hour.', 'It stands.', 'No: say the hour.']) {
      assert.ok(acted[0].includes(part), part);
    }
    assert.deepEqual(confirms(t), BOTH);
    assert.ok(heard.at(-1)[1].includes('No: say the hour.'));
  });

test('a side that asks a second time holds the talk', async () => {
  const { t, acted } = await run([['Say the hour.', false],
    ['At the top.', false]], { copywriter: 2 });
  assert.notEqual(t.state, 'confirmed');
  assert.deepEqual(acted, []);
  assert.equal(talkProblems([t]).length, 1);
});
