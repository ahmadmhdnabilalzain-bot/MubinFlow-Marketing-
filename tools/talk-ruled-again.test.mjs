// A manager's answer to a question on the ruling is the ruling as it now
// is (the lead on LEDGER 5dp): its "stands" counts, and both sides confirm
// what finally holds.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';
import { settle, talkProblems } from './lib/talks.mjs';

const ASK = '{"confirmed":false,"words":"Which hour?"}';

/** `rulings`: [words, stands] in turn; `asks`: who asks, how many times. */
async function run(rulings, asks) {
  const talks = jobTalks();
  const acted = [];
  const heard = [];
  let n = 0;
  const left = { ...asks };
  await settle(talks, { id: 'x/1', channel: 'direction',
    opener: 'copywriter', answerer: 'creative-director', about: 'Usable?',
    answer: 'Draft.', again: async () => 'Still.', save: () => {},
    read: async () => ({ settled: false, words: 'No hour.' }),
    material: () => 'the draft',
    rule: async () => ruled(...rulings[n++]),
    have: async (who, t) => {
      heard.push([who, t.answer]);
      if (left[who] > 0) { left[who] -= 1; return ASK; }
      return had('I have it.');
    },
    act: async (order) => { acted.push(order); return 'Done as ruled.'; } });
  return { t: talks[0], acted, heard };
}

const confirms = (t) => {
  const last = t.turns.findLastIndex((x) => x.kind === 'ruling');
  return t.turns.slice(last + 1).filter((x) => x.kind === 'confirm')
    .map((x) => x.by).sort();
};
const BOTH = ['copywriter', 'creative-director'];

test('"stands" after one question: nothing is reworked', async () => {
  const { t, acted } = await run([['Say the hour.', false],
    ['It stands after all.', true]], { copywriter: 1 });
  assert.equal(t.stands, true);
  assert.deepEqual(acted, []);
  assert.equal(t.state, 'confirmed');
  assert.deepEqual(confirms(t), BOTH);
});

test('"stands" after a question from each side', async () => {
  const { t, acted } = await run([['Say the hour.', false],
    ['Say it at the top.', false], ['It stands after all.', true]],
  { copywriter: 1, 'creative-director': 1 });
  assert.equal(t.stands, true);
  assert.deepEqual(acted, []);
  assert.deepEqual(confirms(t), BOTH);
});

test('"does not stand" to "stands" and back: the whole ruling is followed',
  async () => {
    const { t, acted, heard } = await run([['Say the hour.', false],
      ['It stands.', true], ['No: say the hour.', false]],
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
