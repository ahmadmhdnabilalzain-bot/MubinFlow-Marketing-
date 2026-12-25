// LEDGER 4nr: we sell per job and as packages; no monthly plan,
// retainer, subscription, month-to-month contract or month-keyed slot
// id of ours may appear in any skill pack. A line about a client's own
// price or budget, a vendor's fee or a rival's offer is listed in
// tools/period-model-allow.mjs with its reason.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { walk, hits, RULES } from './period-model-scan.mjs';
import { ALLOW, WHY } from './period-model-allow.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const files = walk(ROOT);
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const allowed = (f, rule) => (ALLOW[f] || [, []])[1].includes(rule);

test('4nr: no pack offers or assumes a monthly plan of ours', () => {
  const found = files.flatMap((f) => hits(read(f))
    .filter(([rule]) => !allowed(f, rule))
    .map(([rule, n, l]) => `${f}:${n} [${rule}] ${l.trim()}`));
  assert.deepEqual(found, []);
  assert.ok(files.length > 1000, 'the scan reads every pack');
});

test('4nr: every pack file is scanned, not a chosen list', () => {
  const packs = fs.readdirSync(path.join(ROOT, 'skills'),
    { withFileTypes: true }).filter((e) => e.isDirectory());
  assert.ok(packs.length >= 50);
  for (const p of packs) {
    assert.ok(files.some((f) => f.startsWith(`skills/${p.name}/`)),
      `${p.name} has no scanned file`);
  }
});

test('4nr: every listed exception still hits and has a reason', () => {
  for (const [f, [why, rules]] of Object.entries(ALLOW)) {
    assert.ok(WHY[why], `${f}: unknown reason ${why}`);
    const got = new Set(hits(read(f)).map(([r]) => r));
    for (const r of rules) {
      assert.ok(got.has(r), `${f}: ${r} no longer needs its listing`);
    }
  }
});

test('4nr: the pack scan catches a planted monthly plan', () => {
  const cases = [
    ['retainer', 'Retainer clients get a monthly report.'],
    ['monthly-offer', 'We sell a monthly plan with 12 posts.'],
    ['monthly-offer', 'Our monthly package includes ads.'],
    ['month-to-month', 'Month-to-month contract, cancel any time.'],
    ['fee-a-month', 'The agency fee is AED 5,000 a month.'],
    ['fee-a-month', 'Package 1: AED 8,000 per month, no VAT.'],
    ['a-month-fee', 'AED 9,000 a month package of 12 pieces'],
    ['fee-per-month', 'Agency fee per month: AED 12,000.'],
    ['month-term', 'A 12-month contract with one approver.'],
    ['month-slot', 'The slot id is slot-2027-01-14, one per month.'],
  ];
  for (const [rule, line] of cases) {
    assert.ok(hits(line).some((h) => h[0] === rule),
      `${rule} not caught: ${line}`);
  }
  assert.equal(RULES.length, 8);
});

test('4nr: the pack scan lets a period and a client budget through',
() => {
  for (const line of [
    'Package 1 is AED 5,000 per period, 12 pieces.',
    'Fee: AED 14,500 per period. Media budget: AED 18,000 a month.',
    'The client spends AED 35,000 a month on Meta.',
    'Plan a fixed term of 12 months, signed once.',
    'The slot id names the piece and the period start.',
    'See [the clause](retainer-turnaround-clause.md) for wording.',
  ]) assert.deepEqual(hits(line), [], line);
});
