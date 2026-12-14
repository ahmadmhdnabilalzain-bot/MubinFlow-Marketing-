import test from 'node:test';
import assert from 'node:assert/strict';
import { ageInvoice, parse } from './invoice-aging.mjs';

test('step follows days late', () => {
  const inv = { ref: 'A', amount: 23100, issued: '2026-10-01',
    due: '2026-10-31' };
  assert.equal(ageInvoice(inv, '2026-11-08').step, 'call');
  assert.equal(ageInvoice(inv, '2026-12-01').step, 'formal letter');
  assert.equal(ageInvoice(inv, '2026-12-01').vatReliefAsk, false);
});

test('edge: not yet due, and due date before issue date', () => {
  const inv = { ref: 'B', amount: 1, issued: '2026-10-01',
    due: '2026-10-31' };
  assert.equal(ageInvoice(inv, '2026-10-20').step, 'not due');
  assert.equal(ageInvoice({ ...inv, due: '2026-09-01' }, '2026-10-20').error,
    'bad dates');
});

test('edge: over 180 days since issue asks the tax adviser', () => {
  const [inv] = parse('C,500,2026-01-01,2026-01-31');
  const r = ageInvoice(inv, '2026-12-13');
  assert.equal(r.vatReliefAsk, true);
  assert.equal(r.step, 'counsel letter');
});
