// The builder's own document passes the contract it is filed under: a
// field the contract asks and the builder leaves out refuses every real
// website build.
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'tsx/esm/api';
import { buildDoc } from './lib/website-build-maker.mjs';

register();
const { MarketingStoredDocument } = await import(
  '../packages/contract/src/index.ts');

test('WL-11: the built document is one the store accepts', async () => {
  const doc = await buildDoc({ order: { client: 'demo-bakery' },
    jobNumber: 'C-0001-J001' }, '.', { lab: async () => ({ lcpMs: 900,
    cls: 0.01, weightKb: 120 }) });
  const read = MarketingStoredDocument.safeParse({ ...doc,
    client: 'demo-bakery', jobNumber: 'C-0001-J001' });
  assert.deepEqual(read.error?.issues ?? [], []);
});

test('4ji: it says the grade it has: weekend, not premium', async () => {
  const { body } = await buildDoc({ order: { client: 'demo-bakery' },
    jobNumber: 'C-0001-J001' }, '.', { lab: async () => ({ lcpMs: 900,
    cls: 0.01, weightKb: 120 }) });
  assert.equal(body.grade.level, 'weekend');
  assert.equal(body.grade.premium, false);
  assert.ok(body.reviewLoop.notApplicable);
});
