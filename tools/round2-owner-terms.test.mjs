// Every match of a term is judged: a negated first mention does not
// cover a later one.
import assert from 'node:assert/strict';
import test from 'node:test';
import { register } from 'tsx/esm/api';
import { ownerTermsFaults } from './lib/owner-terms-gate.mjs';

register();
const TS = await import(new URL(
  '../packages/marketing/src/marketing/owner-terms-gate.ts',
  import.meta.url).href);

const TEXTS = [
  ['4gl', 'We do not arrange posting for you today, but from the week '
    + 'after your sign-off and first review we will post it.'],
  ['4rq', 'We do not send you a quote for this; for anything after that '
    + 'second round of the same work we will send you a quote.'],
];

for (const [id, text] of TEXTS) {
  test(`${id}: the second mention is judged`, () => {
    for (const faults of [ownerTermsFaults(text),
      TS.marketingOwnerTermFaults(text)]) {
      assert.ok(faults.some((f) => f.id === id), JSON.stringify(faults));
    }
  });
}

test('a line that negates each mention passes', () => {
  const text = 'We do not post for you, and we never publish to your pages.';
  assert.deepEqual(ownerTermsFaults(text), []);
});
