// The owner's noes of 24 to 30 December, tried at the real door (LEDGER
// 5bc). No paid call.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { ts } from './lib/owner-noes-kit.mjs';
import { pairRefusal, pinned } from './lib/claude-pair.mjs';
import { GENERATED_QUESTION } from './lib/ui-bans.mjs';
import { buildSystem } from './media-review.mjs';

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

test('no 5dk: an agent is told of Pinterest', () => {
  const ids = readdirSync('agents');
  assert.ok(ids.length > 20);
  for (const id of ids) {
    const file = `agents/${id}/agent.md`;
    assert.doesNotMatch(readFileSync(file, 'utf8'), /pinterest/i, file);
  }
});

test('no 4se: a judge of pictures and pages is not asked if AI made it',
  () => {
    assert.match(GENERATED_QUESTION, /guess this was generated\?.*fails/);
    const judge = buildSystem('creative-director').text;
    assert.ok(judge.includes(GENERATED_QUESTION));
    // a role that judges no work is not handed it: the line can be missed
    assert.ok(!buildSystem('web-developer').text
      .includes(GENERATED_QUESTION));
  });
