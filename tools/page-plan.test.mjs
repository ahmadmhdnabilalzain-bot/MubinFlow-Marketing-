// The page plan step (5cx): the seats plan a page's pictures and words and
// write the prompts, nothing is made before a recorded yes, and what is
// made is exactly what was agreed. Stand-in seats only; nothing is paid.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { agree, makeProblems, setFaults } from './lib/page-plan.mjs';
import { planPage, renderFile } from './lib/page-plan-run.mjs';

const why = { whom: 'an owner of a brokerage', change: 'sees it is one',
  scene: 'a desk at closing time', whyThis: 'the moment renewals pile up',
  learnsFrom: 'floema, part 4' };
const made = { id: 'desk', place: 'first screen', question: 'what is it',
  kind: 'generated', layers: 'flat', why, aspect: '4:3' };
const real = { id: 'quotes', place: 'friction', question: 'saves what',
  kind: 'real', proves: 'quotes side by side', why };
const set = { items: [made, real] };
const screens = [{ id: 'broker-quotes' }];

test('a set stands; a missing reason or a bad kind is told', () => {
  assert.deepEqual(setFaults(set), []);
  assert.match(setFaults({ items: [{ ...made, why: {} }] }).join(), /why/);
  assert.match(setFaults({ items: [{ ...made, kind: 'drawn' }] }).join(),
    /kind/);
  assert.match(setFaults({ items: [made, made] }).join(), /twice/);
});

test('zero pictures needs a reason, any count is allowed', () => {
  assert.match(setFaults({ items: [] }).join(), /reason/);
  assert.deepEqual(setFaults({ items: [], reason: 'screens prove all' }),
    []);
  const many = Array.from({ length: 9 }, (_, n) => ({ ...made,
    id: `p${n}` }));
  assert.deepEqual(setFaults({ items: many }), []);
});

const seats = () => {
  const calls = [];
  const ask = async ({ seat }) => {
    calls.push(seat);
    return { text: seat === 'director' ? JSON.stringify(set)
      : JSON.stringify({ english: '# One system\n\nText.',
        alt: { desk: 'a desk', quotes: 'quotes' } }),
    costUsd: 0, model: 'stand-in' };
  };
  const write = async ({ item }) => ({ prompt: `photo of ${item.id}`,
    record: { promptSha: 'x' }, costUsd: 0 });
  const choose = async () => ({ views: ['broker-quotes'], rounds: [] });
  return { calls, ask, write, choose };
};

const plan = async (over = {}) => planPage({ page: 'Insurance Brokers',
  facts: 'brief text', screens, ...seats(), ...over });

test('director, then words beside, then prompts; screens chosen', async () => {
  const s = seats();
  const got = await planPage({ page: 'P', facts: 'f', screens, ...s });
  assert.deepEqual(s.calls, ['director', 'copy']);
  assert.equal(got.items[0].prompt, 'photo of desk');
  assert.deepEqual(got.items[1].views, ['broker-quotes']);
  assert.match(got.words.english, /One system/);
});

test('a bad set stops before the copy seat is asked', async () => {
  const s = seats();
  const ask = async ({ seat }) => {
    s.calls.push(seat);
    return { text: '{"items":[]}', costUsd: 0 };
  };
  await assert.rejects(() => planPage({ page: 'P', facts: 'f', screens,
    ...s, ask }), /reason/);
  assert.deepEqual(s.calls, ['director']);
});

test('nothing is made without the yes, or with a changed prompt',
  async () => {
    const got = await plan();
    assert.match(makeProblems(got).join(), /no recorded yes/);
    const yes = agree(got, 'the owner');
    assert.deepEqual(makeProblems(yes), []);
    const changed = structuredClone(yes);
    changed.items[0].prompt += ' with a logo';
    assert.match(makeProblems(changed).join(), /desk.*differs/);
    const added = structuredClone(yes);
    added.items.push({ ...yes.items[0], id: 'extra' });
    assert.match(makeProblems(added).join(), /extra/);
  });

test('the file for the owner shows place, reason and the exact prompt',
  async () => {
    const text = renderFile(await plan(), []);
    for (const part of ['first screen', 'photo of desk', 'closing time',
      'One system', 'broker-quotes', 'no yes recorded']) {
      assert.ok(text.includes(part), part);
    }
  });

