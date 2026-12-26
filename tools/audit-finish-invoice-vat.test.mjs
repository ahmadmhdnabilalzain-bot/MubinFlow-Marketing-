// LEDGER 4ru: no VAT anywhere. The invoice-aging script, its worked
// example and its exam question offer no VAT bad-debt relief.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ageInvoice } from
  '../skills/account-manager/scripts/invoice-aging.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const RELIEF = /bad[\s-]+debt|\bVAT\b|tax\s+adviser/i;
const SCRIPT = 'skills/account-manager/scripts/invoice-aging.mjs';
const OLD = 'C,500,2026-01-01,2026-01-31';

test('a very old invoice carries no tax flag', () => {
  const r = ageInvoice({ ref: 'C', amount: 500, issued: '2026-01-01',
    due: '2026-01-31' }, '2026-12-13');
  assert.deepEqual(Object.keys(r).sort(), ['amount', 'late', 'ref', 'step']);
});

test('the command line says nothing of tax', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'age-')),
    'i.csv');
  fs.writeFileSync(file, OLD);
  const out = execFileSync('node', [SCRIPT, file, '2026-12-13'],
    { cwd: ROOT, encoding: 'utf8' });
  assert.match(out, /316 days late: counsel letter/);
  assert.doesNotMatch(out, RELIEF);
});

test('the worked example and the exam question ask for no relief', () => {
  const pack = fs.readdirSync(path.join(ROOT, 'skills/account-manager'),
    { recursive: true }).filter((f) => f.endsWith('.md'))
    .map((f) => `skills/account-manager/${f}`);
  assert.ok(pack.length > 10);
  for (const f of [...pack, 'evals/account-manager/g8-questions-2.md']) {
    assert.doesNotMatch(fs.readFileSync(path.join(ROOT, f), 'utf8'),
      /bad[\s-]+debt/i, f);
  }
});
