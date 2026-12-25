// LEDGER 5aw: no model counts until each page of its maker's guide has
// been read and each piece of advice is in our guide or left out with a
// reason, and the guide reaches the calls. No network, no model call.
import test from 'node:test';
import assert from 'node:assert/strict';
import { allowedModels, faults, loadPending, loadRecords, ROOT }
  from './lib/guide-coverage.mjs';

const TODAY = new Date('2026-12-24');
const records = loadRecords(ROOT);
const base = () => ({ root: ROOT, today: TODAY, models: allowedModels(),
  pending: loadPending(ROOT), records: structuredClone(records) });
const mutate = (fn) => { const a = base(); fn(a); return faults(a); };
const wan = (a) => a.records.find((r) => r.model === 'happy_wan');

test('the shipped records have no fault', () => {
  assert.deepEqual(faults(base()), []);
  assert.ok(wan(base()).pages.length >= 15);
});

test('an allowed model with no record and no reason fails', () => {
  assert.match(mutate((a) => {
    delete a.pending.flux_3_1;
    a.records = a.records.filter((r) => r.model !== 'flux_3_1');
  }).join(), /flux_3_1: no coverage record/);
  assert.match(mutate((a) => { a.pending.happy_wan = 'x'; }).join(),
    /happy_wan: listed as pending but has a record/);
});

test('a page in the maker index that is not recorded is unread', () => {
  assert.match(mutate((a) => wan(a).listed.push('ms:new-page.md'))
    .join(), /new-page\.md: in the index, not read/);
});

test('a page older than 30 days fails', () => {
  assert.match(mutate((a) => { a.today = new Date('2027-02-01'); })
    .join(), /read 2026-12-23, older than 30 days/);
});

test('a line needs a place or a reason, and the place must exist', () => {
  const line = (a) => wan(a).pages[0].advice[0];
  assert.match(mutate((a) => { delete line(a).in; }).join(),
    /neither a place nor a reason/);
  assert.match(mutate((a) => { line(a).in = 'video-happy-wan.md#Nowhere'; })
    .join(), /no section "Nowhere"/);
  assert.match(mutate((a) => { line(a).in = 'no-file.md#x'; }).join(),
    /not a file of the guide/);
  assert.match(mutate((a) => { wan(a).pages[0].advice = []; }).join(),
    /no advice recorded/);
});

test('a guide that does not reach the calls fails', () => {
  assert.match(mutate((a) => wan(a).guide.push(
    'docs/benchmarks/makers/video-muse.md')).join(),
    /video-muse\.md does not reach the film-/);
});

test('each owner point has a verdict, a page and a line', () => {
  assert.equal(wan(base()).owner.length, wan(base()).points.length);
  assert.match(mutate((a) => wan(a).owner.shift()).join(),
    /owner point 1: not compared/);
  assert.match(mutate((a) => { wan(a).owner[0].verdict = 'x'; }).join(),
    /owner point 1: no verdict/);
  assert.match(mutate((a) => { wan(a).owner[0].page = 'ms:none.md'; })
    .join(), /owner point 1: page not in the record/);
  assert.match(mutate((a) => { wan(a).owner[0].verdict = 'silent'; })
    .join(), /owner point 1: no "Owner" line/);
});

test('a record for a maker outside the model list is checked too', () => {
  assert.ok(records.some((r) => r.model === 'elevenlabs'));
  assert.match(mutate((a) => {
    a.records.find((r) => r.model === 'elevenlabs').pages[0].read =
      '2026-01-01';
  }).join(), /older than 30 days/);
});
