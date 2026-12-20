// Runs the payment cases of tools/social-order-pay.test.mjs under tsx
// (the verify path is TypeScript) and prints the answers as JSON.
import { confirmPayment, fakeEvent } from './social-order-pay.mjs';

const secret = 'whsec_test_secret';
const nowMs = Date.parse('2026-12-21T10:00:00Z');
const expect = { client: 'dune-bakery', order: 'o-1' };
const make = (o = {}) => fakeEvent({ client: 'dune-bakery', order: 'o-1',
  amount: 90000, secret, nowMs, id: '1', ...o });
const run = (e, o = {}) => confirmPayment({ ...e, secret, nowMs, expect,
  ...o }).ok;
const e = make();
console.log(JSON.stringify({
  signed: run(e),
  wrongSecret: run(make({ secret: 'whsec_other' })),
  changedBody: run({ ...e, body: e.body.replace('90000', '1') }),
  noSignature: run({ ...e, header: '' }),
  stale: run(e, { nowMs: nowMs + 3_600_000 }),
  otherClient: run(make({ client: 'olive-cafe' })),
  otherOrder: run(make({ order: 'o-2' })) }));
