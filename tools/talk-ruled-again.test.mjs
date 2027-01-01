// A manager's answer to a question on the ruling is the ruling as it now
// is (the lead on LEDGER 5dp): its "stands" counts, and both sides confirm
// what finally holds.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, ruled, jobTalks, tookIt } from './lib/had-testkit.mjs';
import { settle, talkProblems } from './lib/talks.mjs';

const ASK = '{"confirmed":false,"words":"Which hour?"}';

/** `rulings`: [words, stands] in turn; `asks`: who asks, how many times. */
async function run(rulings, asks, times = 1) {
  const talks = jobTalks();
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
      if (!rulings[n]) return '{"words":""}';
      const [words, how] = rulings[n++];
      return typeof how === 'string' ? tookIt(words, how === 'back')
        : ruled(words, how);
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
      ['It stands.', true], ['No: my decision is what stands.', 'keep']],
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
      ['It stands after all.', true], ['I take it back: it is there.', 'back']],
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

/** The take-back question put to the manager as `back` answers it, over
 * runs made at `times`; `back(shown)` gives the manager's reply. */
async function pending(back, times) {
  const talks = [];
  const asked = [];
  const confirmed = [];
  let n = 0;
  const spec = { id: 'x/1', channel: 'direction',
    opener: 'copywriter', answerer: 'creative-director', about: 'Usable?',
    answer: 'Draft.', again: async () => 'Still.', save: () => {},
    read: async () => ({ settled: false, words: 'No hour.' }),
    material: () => 'the draft', act: async () => 'Done as ruled.',
    rule: async (t) => {
      const shown = String(t.answer);
      asked.push(shown.includes(TAKE));
      n += 1;
      if (n === 1) return ruled('Say the hour.', false);
      if (n === 2) return ruled('It stands.', true);
      return back();
    },
    have: async (who) => {
      if (n === 1) return ASK;
      confirmed.push(who);
      return had('I have it.');
    } };
  const errors = [];
  for (const at of times) {
    try { await settle(talks, spec, () => at); } catch (e) {
      errors.push(e.message);
    }
  }
  return { t: talks[0], asked, confirmed, errors };
}
const NOW = '2026-12-26T08:00:00.000Z';
const SOON = '2026-12-26T08:01:00.000Z';
const WAKE = '2026-12-26T08:11:00.000Z';

const unanswered = [['silent', () => '{"words":""}'],
  ['not yet made', () => null],
  ['broken', () => { throw new Error('the seat broke'); }]];
for (const [name, back] of unanswered) {
  test(`take-back ${name}: no side confirms before it is answered`,
    async () => {
      const { t, confirmed, asked } = await pending(back, [NOW, SOON]);
      assert.deepEqual(confirmed, []);
      assert.notEqual(t.state, 'confirmed');
      assert.equal(t.stands, false);
      assert.ok(asked.length > 2, 'no take-back was asked');
      assert.ok(asked.slice(2).every(Boolean), 'only the take-back');
    });
}

test('the clock asks the take-back once, not the question again',
  async () => {
    let calls = 0;
    const { t, asked, confirmed } = await pending(() => {
      calls += 1;
      return calls > 1 ? tookIt('I take it back.') : '{"words":""}';
    }, [NOW, SOON, WAKE]);
    // one asking when it is new, none before its time, one when due
    assert.deepEqual(asked, [false, false, true, true]);
    assert.equal(t.stands, true);
    assert.equal(t.state, 'confirmed');
    assert.equal(confirmed.length, 2);
  });

test('taken back and then ruled again: the whole ruling is followed',
  async () => {
    const { t, acted, heard } = await run([['Say the hour.', false],
      ['It stands.', true], ['I take it back.', 'back'],
      ['No: say the hour.', false]],
    { copywriter: 1, 'creative-director': 1 });
    assert.equal(t.stands, false);
    assert.equal(acted.length, 1);
    assert.ok(acted[0].includes('No: say the hour.'));
    // what was taken back is no longer ordered
    assert.ok(!acted[0].includes('Say the hour.'), acted[0]);
    // other words than the ones taken: both confirm them (rule a)
    assert.deepEqual(confirms(t),
      ['copywriter', 'creative-director']);
    assert.ok(t.turns.some((x) => x.kind === 'confirm'
      && x.by === 'copywriter'));
    assert.ok(heard.at(-1)[1].includes('No: say the hour.'));
  });

test('a side that asks a second time holds the talk', async () => {
  const { t, acted } = await run([['Say the hour.', false],
    ['At the top.', false]], { copywriter: 2 });
  assert.notEqual(t.state, 'confirmed');
  assert.deepEqual(acted, []);
  assert.equal(talkProblems([t]).length, 1);
});

test('"stands" is never read as a take-back', async () => {
  const { t } = await run([['Say the hour.', false], ['It stands.', true],
    ['No, I do not take it back.', true]], { copywriter: 1 });
  assert.equal(t.stands, false);
});

test('after a lift and a new ruling the maker gets what is in force',
  async () => {
    const { acted } = await run([['Say the hour.', false],
      ['It stands.', true], ['I take it back.', 'back'],
      ['No: say the price.', false]],
    { copywriter: 1, 'creative-director': 1 });
    assert.equal(acted.length, 1);
    assert.ok(acted[0].includes('No: say the price.'));
    assert.ok(!acted[0].includes('Say the hour.'), acted[0]);
  });
