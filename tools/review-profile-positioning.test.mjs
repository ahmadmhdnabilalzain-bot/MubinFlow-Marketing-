// The positioning of an order (LEDGER 4zd, 4zq): filed, else what the
// client said, else a draft marked as ours; never made up.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { memoryRecords }
  from '../packages/worker-service/src/records.ts';
import { remember } from './lib/client-dossier.mjs';
import { OURS, positioningForOrder }
  from './lib/client-dossier-positioning.mjs';
import { missingPositioning } from './lib/social-positioning.mjs';

const said = (area, say) => ({ area, say,
  source: { kind: 'chat', ref: 'chat' } });
async function held(...facts) {
  const r = memoryRecords();
  await remember(r, 'a', facts);
  return r;
}
const ALL = [said('buyer', 'Office managers'),
  said('today', 'Supermarket trays'), said('cost', 'Stale by noon'),
  said('difference', 'Baked before six')];

test('what the client said is a positioning a writer may start from',
  async () => {
    const got = await positioningForOrder(await held(...ALL), 'a', {
      draft: () => assert.fail('nothing was missing') });
    assert.deepEqual(missingPositioning(got.positioning), []);
    assert.equal(got.from.buyer, 'asked');
  });

test('a filed one leads; the draft fills only what nobody gave, and is '
  + 'marked ours', async () => {
  const got = await positioningForOrder(await held(ALL[0], ALL[1]), 'a', {
    filed: { today: [{ say: 'Filed today', source: 'brief' }] },
    draft: async ({ missing }) => {
      assert.deepEqual(missing, ['cost', 'difference']);
      return { cost: [{ say: 'Waste', source: 'x' }],
        difference: [{ say: 'Fresh', source: 'x' }],
        buyer: { say: 'Never used' } };
    } });
  assert.deepEqual(got.from, { buyer: 'asked', today: 'filed',
    cost: 'ours', difference: 'ours' });
  assert.equal(got.positioning.cost[0].source, OURS);
  assert.deepEqual(missingPositioning(got.positioning), []);
});

test('a part nobody holds is named, never made up', async () => {
  const got = await positioningForOrder(await held(ALL[0]), 'a');
  assert.equal(got.positioning, undefined);
  assert.deepEqual(got.missing, ['today', 'cost', 'difference']);
});
