// The screens of a picture are chosen whole, and a second agent who has
// not seen the choice says what each product does from the picture
// alone; a wrong or vague answer sends the choice back. All on record.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseViews, choiceProblems } from './lib/screen-choice.mjs';

const product = { name: 'MubinFlow - Projects', does: 'runs building work',
  screens: ['home', 'loader', 'review'].map((id) => ({ id,
    bytes: Buffer.from(id) })) };

/** Picks `loader` first and `home` once told why it failed. */
function seats() {
  const seen = [];
  const ask = async (q) => {
    seen.push(q);
    const n = seen.filter((s) => s.seat === q.seat).length;
    if (q.seat === 'choose') {
      return { text: JSON.stringify({ views: [n === 1 ? 'loader' : 'home'],
        why: 'real work' }) };
    }
    if (q.seat === 'read') return { text: JSON.stringify({ says: `${n}` }) };
    return { text: JSON.stringify({ verdict: n === 1 ? 'vague' : 'right',
      why: 'one loader bar' }) };
  };
  return { seen, ask };
}

test('a vague reading sends the choice back, both on record', async () => {
  const s = seats();
  const got = await chooseViews(product, { ask: s.ask });
  assert.deepEqual(got.views, ['home']);
  assert.deepEqual(got.rounds.map((r) => [r.views, r.says, r.verdict]),
    [[['loader'], '1', 'vague'], [['home'], '2', 'right']]);
  assert.match(s.seen[3].task, /one loader bar/);
  assert.deepEqual(choiceProblems([got], [product.name]), []);
});

test('the reader is given the chosen pictures and no name', async () => {
  const s = seats();
  await chooseViews(product, { ask: s.ask });
  const read = s.seen.find((q) => q.seat === 'read');
  assert.deepEqual(read.files.map((f) => f.name), ['view-1.png']);
  assert.doesNotMatch(read.task, /Projects|building|loader/);
  assert.equal(s.seen[0].files.length, 3);
});

test('no record, or no stranger who got it, is a problem', () => {
  assert.match(choiceProblems([], ['A']).join(), /A: no screen choice/);
  assert.match(choiceProblems([{ product: 'A', views: ['x'], rounds:
    [{ says: 's', verdict: 'wrong' }] }], ['A']).join(), /stranger/);
});
