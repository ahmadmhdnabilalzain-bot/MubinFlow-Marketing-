import test from 'node:test';
import assert from 'node:assert/strict';
import { checkStore } from './store-copy-check.mjs';

test('play fields over the limits are reported with counts', () => {
  const r = checkStore('play', { name: 'x'.repeat(31), short: 'ok' });
  assert.equal(r.ok, false);
  assert.deepEqual(r.findings, ['name: 31 characters, limit 30']);
});

test('apple keywords: name repeat and short words are flagged', () => {
  const r = checkStore('apple', { keywords: 'wallet,pay,ab,cards' },
    'Rasid Wallet');
  assert.equal(r.findings.length, 2);
  const all = r.findings.join('|');
  assert.ok(all.includes('"ab"') && all.includes('"wallet"'));
});

test('edge: Arabic keywords count bytes, not characters', () => {
  const r = checkStore('apple', { keywords: 'محفظة،'.repeat(10) });
  assert.equal(r.ok, false);
  assert.ok(r.findings[0].includes('bytes'));
});

test('edge: an unknown store throws', () => {
  assert.throws(() => checkStore('huawei', {}), /unknown store/);
});
