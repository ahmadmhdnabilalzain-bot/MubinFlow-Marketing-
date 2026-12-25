// The reviewer's yes on a round of change is filed in the reviewer's
// words; the maker's text is only the change on record.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkRound } from './lib/adjust-check.mjs';

test('a pass hands on the reviewer\'s own words', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'adjust-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'site'));
  fs.writeFileSync(path.join(root, 'site', 'index.html'),
    '<h1>Kitchens fitted</h1>');
  const order = { records: [{ artifact: 'website-build',
    buildDir: 'site' }] };
  const file = path.join(root, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  let got;
  const w = { client: 'c', job: 'C-0001-J001', env: {},
    store: { list: async () => ({ ok: true,
      records: [{ record: { request: 'Larger.' } }] }),
    get: async () => ({ ok: false }) },
    m: { MARKETING_BUILD_MAKER: 'web-developer',
      MARKETING_BUILD_REVIEWER: 'quality-reviewer',
      marketingAdjustmentMade: async () => ({ ok: true }),
      marketingAdjustmentReviewed: async (...a) => {
        got = a.slice(3);
        return { ok: true, backToClient: true };
      } } };
  const ask = async () => ({ text: JSON.stringify({ pass: true,
    words: 'The headline reads well.' }) });
  await checkRound(w, { order, file, round: 1,
    change: 'I made the headline larger.' },
  { ask, walk: async () => [], 'jobs-root': root });
  assert.deepEqual(got, ['approved', 'The headline reads well.',
    'I made the headline larger.']);
});
