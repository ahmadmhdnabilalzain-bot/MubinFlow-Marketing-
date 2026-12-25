// LEDGER 4xo: the owner's "brief is fine" is the client's sign-off of
// the client brief on order mubinflow-ae-site, recorded in the order by
// the flow's typed sign-off.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const order = new URL('../jobs/fixtures-own-site/order.json',
  import.meta.url);

export const ownerSigned = (o) => (o.records ?? []).some((r) =>
  r.artifact === 'client-brief' && r.kind === 'sign-off'
  && r.role === 'owner' && r.verdict === 'approved'
  && r.typed === 'approved');

test('4xo: the order holds the owner\'s typed sign-off of the brief', () => {
  assert.ok(ownerSigned(JSON.parse(fs.readFileSync(order, 'utf8'))));
});

test('4xo: another seat\'s sign-off is not the owner\'s', () => {
  const rec = { artifact: 'client-brief', kind: 'sign-off',
    role: 'account-manager', verdict: 'approved', typed: 'approved' };
  assert.equal(ownerSigned({ records: [rec] }), false);
});
