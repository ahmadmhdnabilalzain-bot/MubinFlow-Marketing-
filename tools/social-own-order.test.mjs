// The owner's own social order (LEDGER 4yu, count and mix as 4yy): our
// agency is the client, named pieces of one product, one at a time, for
// brand awareness, with no payment and no publisher account. The waiting
// for each approval: packages/worker-service/tests/social-one-by-one.
import './lib/own-site-live.mjs';
import './lib/own-site-fixture.mjs';
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { openOwnOrder, OWN } from './lib/social-own-order.mjs';
import { memoryRecords } from '../packages/worker-service/src/records.ts';

test('4yu: the order opens through the flow with its named pieces',
  async () => {
    const records = memoryRecords(), key = `${OWN.client}/${OWN.order}`;
    await openOwnOrder(records, ['en']);
    const f = await records.get('social-facts', key);
    assert.equal(f.oneByOne, true);
    assert.equal(f.ownOrder, true);
    assert.equal(f.business, 'MubinFlow - Insurance Brokers');
    assert.equal(f.brief.goals, 'brand awareness');
    // one carousel, one motion graphics video, one cinematic reel (4yy)
    assert.deepEqual(f.perPeriod,
      { carousel: 1, motion: 1, cinematic: 1 });
    assert.equal(f.count, 3);
    assert.equal(f.briefConfirmed, true);
    // files are handed over: no publisher is asked for at opening
    assert.equal(await records.get('social-publisher', key), undefined);
  });

test('a test run never writes the filed profile', async () => {
  const { ownProfile, OWN } = await import('./lib/social-own-order.mjs');
  const records = ownProfile();
  const had = await records.get('client-dossier', OWN.client);
  const { DOSSIER } = await import('./lib/client-dossier.mjs');
  await assert.rejects(records.put(DOSSIER, OWN.client, had ?? {}),
    /a test may not write/);
});
