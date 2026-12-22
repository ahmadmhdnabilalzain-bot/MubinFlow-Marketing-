// What a client approved or chose in any service is filed in their one
// profile (LEDGER 4zq) and read by every other service; silence is not
// their approval.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { memoryRecords }
  from '../packages/worker-service/src/records.ts';
import { giveFacts, readDossier } from './lib/client-dossier.mjs';
import { storeOlder } from './lib/client-dossier-store.mjs';

const AT = '2026-12-22T10:00:00.000Z';

async function acted() {
  const r = memoryRecords();
  await r.put('social-order', 'a/s1', {
    direction: { chosen: 'Night bakers', by: 'client', chosenAt: AT },
    pieces: [
      { id: 'p1', status: 'approved', approvedBy: 'client',
        approvedAt: AT, caption: { en: 'Bread before dawn' } },
      { id: 'p2', status: 'approved', approvedBy: 'silence',
        caption: { en: 'Nobody said yes to this' } }] });
  await r.put('social-order', 'ab/s9', { pieces: [{ id: 'p1',
    status: 'approved', approvedBy: 'client', caption: { en: 'Not ours' } }]
  });
  await r.put('logo-orders', 'a', ['L1']);
  await r.put('logo-order-events', 'a/L1', [
    { kind: 'picked', concept: 'c1-2', at: AT },
    { kind: 'accepted', at: AT }]);
  await r.put('search-order', 'x', { id: 'x', client: 'a',
    approvedBy: 'client' });
  await r.put('ads-order', 'a/d1', { creatives: { c1: {
    status: 'approved', how: 'client-signed-in', shownAt: AT,
    creative: { headline: { en: 'Order by eight' } } } } });
  return r;
}

test('every service\'s approvals and choices are in the profile',
  async () => {
    const r = await acted();
    const block = (await giveFacts(r, 'a')).block;
    for (const said of ['Night bakers', 'Bread before dawn', 'c1-2',
      'search changes', 'Order by eight']) {
      assert.ok(block.includes(said), said);
    }
    assert.doesNotMatch(block, /Nobody said yes|Not ours/);
    const n = (await readDossier(r, 'a')).approved.length;
    assert.equal((await readDossier(r, 'a')).approved.length, n);
  });

test('a website pick and approval in the Store are filed', async () => {
  const rows = { 'concept-pick': [{ jobNumber: 'C-1', pick: 'calm',
    comments: '', at: AT }], 'job-approval': [{ jobNumber: 'C-1',
    version: 2, at: AT }] };
  const store = { get: async () => ({ ok: false }),
    list: async (c, kind) => ({ ok: true, records: c === 'a'
      ? (rows[kind] ?? []).map((record) => ({ record })) : [] }) };
  const d = await readDossier(memoryRecords(), 'a',
    { older: storeOlder(store) });
  assert.deepEqual(d.approved.map((x) => x.say),
    ['Website concept calm', 'The website, version 2']);
});
