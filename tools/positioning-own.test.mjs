// Our own brand and Insurance Brokers are filed from the owner's rules
// (LEDGER 4zd, 4zf): the filed lines stand under the same check as a
// client's, and name no store the app is not on.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OWN_POSITIONING as filed } from './lib/positioning-own.mjs';

const { MarketingPositioning, marketingPositioningFaults } = await import(
  '../packages/contract/src/index.ts');

for (const name of ['brand', 'Insurance Brokers']) {
  test(`${name}: the filed positioning stands`, () => {
    const p = MarketingPositioning.parse(filed[name]);
    assert.deepEqual(marketingPositioningFaults(p), []);
    assert.match(p.buyer.source, /^owner, LEDGER 4zd\/4zf$/);
  });
}

test('the brokers are told the app is on no store', () => {
  const p = filed['Insurance Brokers'];
  assert.ok(p.notYet.some((x) => /not on an app store/.test(x.say)));
});

test('5bi: the Projects positioning is filed, from the spec alone', () => {
  const p = MarketingPositioning.parse(filed.Projects);
  assert.deepEqual(marketingPositioningFaults(p), []);
  assert.match(p.buyer.source, /LEDGER 5bi/);
});
