// The suite record keeps product names that hold a hyphen
// ("MubinFlow - Legal"), splits a hero-stock row that lists several
// products, and counts each coming product once.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { splitProducts, suiteRecordOf } from './lib/visual-flow-council.mjs';

test('a row of products is split with the row\'s prefix', () => {
  assert.deepEqual(splitProducts('MubinFlow - Legal, F&B, Factories'),
    ['MubinFlow - Legal', 'MubinFlow - F&B', 'MubinFlow - Factories']);
  assert.deepEqual(splitProducts('Solo'), ['Solo']);
});

test('coming-soon lines with a hyphenated name give whole names, once',
() => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'suite-'));
  const f = path.join(dir, 'brief.json');
  fs.writeFileSync(f, JSON.stringify({ body: { snapshot: { serviceLines: [
    'MubinFlow - Marketing (live)',
    'MubinFlow - Legal (coming soon)',
    'MubinFlow - F&B (coming soon)'] }, offerAndSalesProcess: { heroStock: [
    { product: 'MubinFlow - Marketing', inStock: true },
    { product: 'MubinFlow - Legal, F&B', inStock: false }] } } }));
  const r = suiteRecordOf({ records: [{ artifact: 'client-brief',
    files: [f] }] });
  assert.deepEqual(r.live, ['MubinFlow - Marketing']);
  assert.deepEqual(r.coming, ['MubinFlow - Legal', 'MubinFlow - F&B']);
  assert.equal(r.comingCount, 2);
  assert.ok(!r.coming.includes('MubinFlow'));
});
