import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { checkBrand, NINE } from './lib/brand-rivals.mjs';

const load = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const matrix = () => load('org/brand-matrix.json');
const rivals = () => load('org/brand-rivals.json');
const measured = () => load('org/brand-measured.json');
const NOW = Date.parse(measured().measuredOn) + 5 * 86400000;
const run = (m, r = rivals(), d = measured(), now = NOW) =>
  checkBrand(m, r, d, now);
const has = (probs, needle) => assert.ok(
  probs.some((p) => p.includes(needle)), `${needle} in ${probs}`);

test('4nk the filed matrix, rivals and measurements pass', () => {
  assert.deepEqual(run(matrix()), []);
});

test('4nk nine rivals are named in the ledger and the file', () => {
  const ledger = fs.readFileSync('LEDGER.md', 'utf8');
  for (const n of NINE) assert.ok(ledger.includes(n), n);
  assert.equal(rivals().rivals.length, 9);
});

test('4nk a row a rival holds with no holder of ours fails', () => {
  const m = matrix();
  const r = m.rows.find((x) => x.id === 'qr-share');
  r.packs = []; r.code = [];
  has(run(m), 'no holder of ours');
});

test('4nk an open gap without a reason or unit fails', () => {
  const m = matrix();
  const g = m.rows.find((x) => x.gap);
  g.gap.reason = '';
  has(run(m), 'needs a reason and a unit');
  g.gap.reason = 'x'; g.gap.unit = [''];
  has(run(m), 'needs a reason and a unit');
});

test('4nk a gap with its reason and unit passes', () => {
  const m = matrix();
  assert.ok(m.rows.filter((x) => x.gap).length >= 4);
  assert.deepEqual(run(m), []);
});

test('4nk a rival dropped fails, in the list and in the matrix', () => {
  const r = rivals();
  r.rivals = r.rivals.filter((x) => x.id !== 'vowels.ae');
  has(run(matrix(), r), 'rival vowels.ae dropped');
  const m = matrix();
  for (const row of m.rows) {
    row.rivals = row.rivals.filter((x) => x !== 'skyne.com');
  }
  has(run(m), 'skyne.com holds no row');
});

test('4nk a holder that does not exist fails', () => {
  const m = matrix();
  m.rows[0].code = ['packages/brand-kit/src/nothing-here.ts'];
  has(run(m), 'is missing');
});

test('4nk a measured table over 30 days old fails', () => {
  const late = Date.parse(measured().measuredOn) + 31 * 86400000;
  has(run(matrix(), rivals(), measured(), late), 'older than 30 days');
  const ok = Date.parse(measured().measuredOn) + 30 * 86400000;
  assert.deepEqual(run(matrix(), rivals(), measured(), ok), []);
});

test('4nk a measured table with no date or no rival line fails', () => {
  const d = measured(); delete d.measuredOn;
  has(run(matrix(), rivals(), d), 'undated');
  const e = measured(); delete e.versus['hihello.com'];
  has(run(matrix(), rivals(), e), 'no measured line for hihello.com');
});

test('4nk the covers and the card QR are measured', () => {
  const c = measured().counts;
  assert.ok(c.socialCovers >= 8 && c.qrCodes >= 1);
  // 4wy: no digital card page, tag record or contact file
  assert.equal(c.digitalCardPages ?? c.nfcRecords ?? c.vcards, undefined);
  assert.equal(measured().paidCalls, 0);
});
