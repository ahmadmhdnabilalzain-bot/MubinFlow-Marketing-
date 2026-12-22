// Quoted and fixed terms through the Arabic gate: never replaced, and a
// broken line is asked again alone without losing the rest.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gateOnce } from './lib/site-gate-lines.mjs';

const LINES = [{ id: 'sample', ar: 'أرسلوا طلبكم.', en: 'Send.' },
  { id: 'crm-not', ar: 'إدارة علاقات العملاء', quoted: true,
    en: 'customer relationship management (CRM)' }];
const run = async (answer, check) => {
  const calls = [];
  const ctx = { cacheDir: `/tmp/quoted-${process.pid}-${Math.random()}`,
    pageGate: async (lines, step, more) => {
      calls.push({ lines, more });
      return { approved: true,
        lines: lines.map((l) => ({ ...l, ar: answer(l, calls.length) })) };
    } };
  return { calls, out: await gateOnce(ctx, 'x', LINES, check) };
};
const of = (got, id) => got.out.find((l) => l.id === id).ar;

test('the gate is told a quoted term is kept', async () => {
  const got = await run((l) => l.ar);
  assert.equal(got.calls.length, 1);
  assert.match(got.calls[0].lines[1].en, /never to be used/);
  assert.equal(got.calls[0].lines[1].quoted, undefined);
  assert.deepEqual(got.calls[0].more.known, [LINES[1].ar]);
});

test('a spelling correction is taken, a replacement is not', async () => {
  const fixed = await run((l) => (l.id === 'crm-not'
    ? 'ادارة علاقات العملاء' : l.ar));
  assert.equal(of(fixed, 'crm-not'), 'ادارة علاقات العملاء');
  const got = await run((l, n) => (l.id === 'crm-not' && n === 1
    ? 'خدمة الزبائن' : `${l.ar}`));
  assert.equal(got.calls.length, 2);
  assert.deepEqual(got.calls[1].lines.map((l) => l.id), ['crm-not']);
  assert.equal(of(got, 'crm-not'), LINES[1].ar);
  await assert.rejects(run((l) => (l.id === 'crm-not' ? 'آخر' : l.ar)),
    /crm-not/);
});

test('one broken line is asked alone, the rest keeps its pass', async () => {
  const check = (back) => (back.find((l) => l.id === 'sample')?.ar
    .includes('.') === false ? ['sample: lost its full stop'] : []);
  const got = await run((l, n) => (l.id === 'sample'
    ? (n === 1 ? 'أرسلوا' : 'أرسلوا الطلب.') : l.ar), check);
  assert.deepEqual(got.calls[1].lines.map((l) => l.ar), [LINES[0].ar]);
  assert.equal(of(got, 'sample'), 'أرسلوا الطلب.');
});
