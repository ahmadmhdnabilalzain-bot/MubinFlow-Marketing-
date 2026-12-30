// The owner's noes of 24 to 30 December, tried at the real door (LEDGER
// 5bc). No paid call.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ts } from './lib/owner-noes-kit.mjs';
import { pairRefusal, pinned } from './lib/claude-pair.mjs';

test('no 5bm: an older Claude model is asked for', () => {
  for (const old of ['claude-sonnet-5-5', 'claude-opus-5-5', 'sonnet']) {
    assert.match(pairRefusal(old), /is not called/);
    assert.throws(() => pinned(old), /is not called/);
  }
  assert.equal(pairRefusal('claude-sonnet-5-6'), null);
});

test('no 5dk: a Pinterest ad platform is named', async () => {
  const { MarketingAdPlatformId } = await ts(
    'packages/contract/src/marketing-product-ids.ts');
  assert.equal(MarketingAdPlatformId.safeParse('pinterest-ads').success,
    false);
  assert.equal(MarketingAdPlatformId.safeParse('meta-ads').success, true);
});
