// The screens of a picture are chosen whole, and a second agent who has
// not seen the choice says what each product does from the picture
// alone; a wrong or vague answer sends the choice back. All on record.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { chooseViews, choiceProblems } from './lib/screen-choice.mjs';
import { gateProblems, screensOfProduct }
  from './lib/screen-choice-command.mjs';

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

test('every desktop screen of a product is looked at, phones paired', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'screens-'));
  const at = path.join(dir, 'projects');
  fs.mkdirSync(at);
  for (const f of ['a.png', 'a-phone.png', 'a-ar.png', 'a-dark.png',
    'b.webp', 'b-ar-phone.webp', 'screens.json']) {
    fs.writeFileSync(path.join(at, f), f);
  }
  const got = screensOfProduct(dir, 'MubinFlow - Projects');
  assert.deepEqual(got.map((s) => [s.id, s.ext, path.basename(s.narrow)]),
    [['a', 'png', 'a-phone.png'], ['b', 'webp', 'b.webp']]);
});

test('no paid picture of a suite without the choice on record', () => {
  const names = ['MubinFlow - A', 'MubinFlow - B'];
  assert.match(gateProblems(undefined, names).join(), /screen-choice/);
  assert.deepEqual(gateProblems(undefined, ['One']), []);
});

test('a screen named by its file is that screen, answer kept', async () => {
  const text = JSON.stringify({ views: ['home.png'], why: 'w' });
  const got = await chooseViews(product, { ask: async (q) => ({ text:
    q.seat === 'choose' ? text
      : JSON.stringify({ says: 's', verdict: 'right' }) }) });
  assert.deepEqual(got.views, ['home']);
  assert.equal(got.rounds[0].answer, text);
});
