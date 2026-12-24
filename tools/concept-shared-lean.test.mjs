// The concept maker reads the order context; its shared block carries
// only what that context does not, never a whole file beside it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sharedOf } from './lib/make-text.mjs';
import { orderContext, contextParts } from './lib/order-context.mjs';
import { amendmentsText } from './lib/visual-flow-amend.mjs';

const order = JSON.parse(fs.readFileSync(
  'jobs/mubinflow-ae-site/order.json', 'utf8'));
const read = fs.readFileSync(order.businessRead.file, 'utf8');
const intake = JSON.parse(fs.readFileSync(order.intake.file, 'utf8'));

test('the lean block repeats nothing the order context carries', () => {
  const lean = sharedOf(order, read, false, true);
  const context = orderContext(order);
  assert.ok(lean.length < sharedOf(order, read).length / 3, `${lean.length}`);
  assert.ok(!lean.includes(amendmentsText(order)));
  assert.ok(!lean.includes(read));
  assert.ok(context.includes(amendmentsText(order)));
  assert.ok(context.includes(contextParts(order).read));
});

test('the lean block keeps what only the intake holds', () => {
  const lean = sharedOf(order, read, false, true);
  assert.ok(lean.includes(JSON.stringify(intake.floor)));
  assert.ok(lean.includes(order.orderId));
  for (const u of intake.uploads.filter((x) => x.summary)) {
    assert.ok(lean.includes(JSON.stringify(u.summary).slice(1, -1)), u.name);
  }
});
