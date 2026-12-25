// LEDGER 5dv: the website's makers and its judges read one context, and
// it holds the client's examples with what they like in them.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { orderAsk, orderContext } from './lib/order-context.mjs';
import { briefOf } from './lib/model-door.mjs';
import { writeBrief } from './lib/social-order-text.mjs';
import { marketingExamplesBlock }
  from '../packages/contract/src/marketing-examples.ts';

const orderWith = (benchmarks) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'examples-'));
  const file = path.join(d, 'intake.json');
  fs.writeFileSync(file, JSON.stringify({ brief: {}, benchmarks }));
  const order = { client: 'c', order: 'o', intake: { file } };
  const at = path.join(d, 'order.json');
  fs.writeFileSync(at, JSON.stringify(order));
  return { order, at };
};
const EXAMPLES = [{ name: 'a famous jeweller', url: 'https://example.com',
  like: 'the slow pictures' }, { handle: '@demo.shop',
  platform: 'instagram', like: 'the warm tone', dislike: 'the pop-ups' }];

test('the maker and the judge both get the examples', async () => {
  const { order, at } = orderWith(EXAMPLES);
  const built = orderContext(order);
  for (const w of ['a famous jeweller', 'https://example.com',
    'the slow pictures', '@demo.shop on instagram', 'the warm tone',
    'the pop-ups', 'If you make', 'If you judge']) {
    assert.ok(built.includes(w), w);
  }
  let seen = '';
  await orderAsk(async (r) => { seen = r.task; return {}; }, at)(
    { task: 'judge it' });
  assert.ok(seen.includes('the slow pictures'));
});

test('with none given the work goes on and says why', () => {
  const built = orderContext(orderWith([]).order);
  assert.match(built, /named no example.*say what you chose and why/);
});

test('every seat under the order reads them in the signed brief', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'brief-'));
  writeBrief(root, 'o', { business: 'Demo',
    clientExamples: marketingExamplesBlock(EXAMPLES) }, '2026-12-25');
  const { text } = briefOf('o', root);
  assert.ok(text.includes('the warm tone') && text.includes('If you judge'));
});
