// The screens of a picture are chosen whole, and a second agent who has
// not seen the choice says what each product does from the picture
// alone; a wrong or vague answer sends the choice back. All on record.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { chooseViews, choiceProblems } from './lib/screen-choice.mjs';
import { gateProblems, screenChoiceCommand, screensOfProduct }
  from './lib/screen-choice-command.mjs';

const product = { name: 'MubinFlow - Projects', does: 'runs building work',
  screens: ['home', 'loader', 'review'].map((id) => ({ id,
    bytes: Buffer.from(id) })) };

/** Picks `loader` first and `home` once told why it failed. */
function seats() {
  const seen = [];
  const ask = async (q) => {
    seen.push(q);
    // the director takes the reading
    if (q.seat === 'talk') {
      return { text: '{"settled":true,"words":"I take these views."}' };
    }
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
  assert.match(choiceProblems([{ product: 'A', views: ['x'], talks: [], rounds:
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
    q.seat === 'choose' ? text : q.seat === 'talk'
      ? '{"settled":true,"words":"I take it."}'
      : JSON.stringify({ says: 's', verdict: 'right' }) }) });
  assert.deepEqual(got.views, ['home']);
  assert.equal(got.rounds[0].answer, text);
});

test('a rerun keeps every standing choice in the filed record', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'choice-'));
  const put = (f, v) => fs.writeFileSync(path.join(dir, f),
    typeof v === 'string' ? v : JSON.stringify(v));
  for (const d of ['docs', 'a', 'b']) fs.mkdirSync(path.join(dir, d));
  put('a/x.png', 'x');
  put('b/y.png', 'y');
  put('brief.json', { body: { offerAndSalesProcess: { heroStock: [
    { product: 'M - A', inStock: true }, { product: 'M - B',
      inStock: true }] } } });
  const order = { records: [{ artifact: 'client-brief',
    files: [path.join(dir, 'brief.json')] }] };
  const run = () => screenChoiceCommand(path.join(dir, 'order.json'),
    { 'screens-dir': dir, paid: true, 'job-number': 'J' },
    { read: () => order, ask: async (q) => ({ text: JSON.stringify(
      q.seat === 'talk' ? { settled: true, words: 'I take it.' }
        : { views: [q.files[0]?.name], says: 's', verdict: 'right' }) }) });
  await run();
  const file = path.join(dir, 'docs', 'screen-choice.json');
  const first = JSON.parse(fs.readFileSync(file, 'utf8'));
  // the first product is asked again, the last one stands
  put('a/x.png', 'changed');
  await run();
  const names = JSON.parse(fs.readFileSync(file, 'utf8')).products
    .map((p) => p.product);
  assert.deepEqual(names, first.products.map((p) => p.product));
});
