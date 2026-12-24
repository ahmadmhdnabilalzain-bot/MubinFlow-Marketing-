// LEDGER 5aw, the refusal: no paid film or picture is made with a model
// whose record is pending, missing or stale.
import test from 'node:test';
import assert from 'node:assert/strict';
import { guideRefusal, paidRefusal, standInRecords } from
  './lib/guide-gate.mjs';
import { allowedModels, faults, loadRecords } from
  './lib/guide-coverage.mjs';

const today = new Date('2026-12-24');
const records = loadRecords();
const wan = records.find((r) => r.model === 'happy_wan');
const ask = (model, o = {}) => guideRefusal(model,
  { today, records: [wan], pending: {}, ...o });

test('a model with a complete record is not refused', () => {
  assert.equal(ask('happy_wan'), null);
});

test('a missing record is refused, naming a model that is ready', () => {
  const why = ask('muse_video_2_0');
  assert.match(why, /muse_video_2_0: no coverage record/);
  assert.match(why, /Make it with happy_wan\./);
});

test('a pending model is refused, with its reason', () => {
  assert.match(ask('flux_3_1', { pending: { flux_3_1: 'not read' } }),
    /flux_3_1: pending \(not read\).*No picture model/);
});

test('a stale record is refused', () => {
  assert.match(ask('happy_wan', { today: new Date('2027-03-01') }),
    /older than 30 days.*No film model/);
});

test('pending no longer passes the check for an allowed model', () => {
  const out = faults({ today, records: [wan], models: allowedModels(),
    pending: { flux_3_1: 'not read' } });
  assert.match(out.join(), /flux_3_1: pending \(not read\)/);
});

test('only a test, in code, can stand in for the records', () => {
  // An invented model with no record: every real one may be read.
  const invented = { models: [{ id: 'invented_1', kind: 'picture' }],
    records: [], pending: {} };
  standInRecords(true);
  assert.equal(paidRefusal('invented_1', invented), null);
  standInRecords(false);
  assert.match(paidRefusal('invented_1', invented) ?? '', /invented_1/);
});
