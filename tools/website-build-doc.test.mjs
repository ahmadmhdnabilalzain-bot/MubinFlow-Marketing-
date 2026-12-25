// The document the website build writes about itself must be one the
// flow accepts: the contract reads it, with its grade (4ji).
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDoc } from './lib/website-build-maker.mjs';
import { MarketingWebsiteBuild } from '../packages/contract/src/index.ts';

const made = () => buildDoc({ order: { client: 'sample-co' },
  jobNumber: 'INT-sample' }, '.', {
  lab: async () => ({ lcpMs: 600, cls: 0, weightKb: 300 }) });

test('the built website\'s own document passes the contract', async () => {
  const read = MarketingWebsiteBuild.safeParse(await made());
  assert.deepEqual(read.error?.issues ?? [], []);
});

test('4ji: it says the grade it has: weekend, not premium', async () => {
  const { body } = await made();
  assert.equal(body.grade.level, 'weekend');
  assert.equal(body.grade.premium, false);
  assert.ok(body.reviewLoop.notApplicable);
});
