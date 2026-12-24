import test from 'node:test';
import assert from 'node:assert/strict';
import { ageInvoice, parse, STEPS } from './invoice-aging.mjs';

test('step follows days late', () => {
  const inv = { ref: 'A', amount: 23100, issued: '2026-10-01',
    due: '2026-10-31' };
  assert.equal(ageInvoice(inv, '2026-11-08').step, 'second reminder');
  assert.equal(ageInvoice(inv, '2026-12-01').step, 'formal letter');
});

test('every chase step is written: no call (4qp)', () => {
  for (const [, step] of STEPS) assert.doesNotMatch(step, /call|phone/i);
});

test('edge: not yet due, and due date before issue date', () => {
  const inv = { ref: 'B', amount: 1, issued: '2026-10-01',
    due: '2026-10-31' };
  assert.equal(ageInvoice(inv, '2026-10-20').step, 'not due');
  assert.equal(ageInvoice({ ...inv, due: '2026-09-01' }, '2026-10-20').error,
    'bad dates');
});

test('edge: a very old invoice is at the counsel step', () => {
  const [inv] = parse('C,500,2026-01-01,2026-01-31');
  const r = ageInvoice(inv, '2026-12-13');
  assert.equal(r.late, 316);
  assert.equal(r.step, 'counsel letter');
});
