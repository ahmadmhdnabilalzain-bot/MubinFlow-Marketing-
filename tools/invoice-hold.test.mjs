// LEDGER 4vt: the invoice template waits until the pool is done.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BRIEF, holdProblems } from './lib/invoice-hold.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const fixture = (held, traces = []) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'hold-'));
  fs.mkdirSync(path.join(root, 'docs/briefs'), { recursive: true });
  fs.writeFileSync(path.join(root, BRIEF), `ROLE: WORKER\n\n${
    held ? 'HELD (LEDGER 4vt): do not start.\n' : ''}# brief\n`);
  for (const t of traces) {
    fs.mkdirSync(path.dirname(path.join(root, t)), { recursive: true });
    fs.writeFileSync(path.join(root, t), '{}');
  }
  return root;
};

test('4vt: the real repository honours the invoice hold', () => {
  assert.deepEqual(holdProblems(REPO), []);
});

test('planted 4vt: an invoice order under a HELD brief fails', () => {
  const root = fixture(true, ['jobs/mubinflow-invoice/order.json']);
  assert.match(holdProblems(root).join(), /jobs\/mubinflow-invoice/);
});

test('planted 4vt: an acceptance record under a HELD brief fails', () => {
  const root = fixture(true, ['org/acceptance/w-invoice-design.json']);
  assert.match(holdProblems(root).join(), /w-invoice-design.json/);
});

test('4vt: once the lead lifts the line, the work may exist', () => {
  const root = fixture(false, ['jobs/mubinflow-invoice/order.json']);
  assert.deepEqual(holdProblems(root), []);
});

test('planted 4vt: a missing brief is a fault, not a pass', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'hold-'));
  assert.match(holdProblems(root).join(), /missing/);
});
