// "Met by" (W-SITE-DOCS): a need the order never bought is met only by
// signed sources, field by field. For each need: one missing field
// stops it and is named; all present passes and is recorded. Nothing is
// added to `signed`. A need signed by the agency and awaiting only the
// client lets making carry on where the lifecycle asks "signed off".
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MET_BY, agencySigned, metFromSources, recordMet,
  signedWithSources, unmetLines } from './lib/need-sources.mjs';

const INTAKE = { order: 'demo', signedBy: 'client-onboarding',
  clientConfirmedAt: '2026-01-01', floor: { domain: { value: 'example.test' },
  enquiryEmail: { value: 'none' } }, deliverables: {
  confirmedAt: '2026-01-01', list: ['A website'] } };

/** An order with every source standing, after `cut` removes one. */
function orderWith(cut = () => {}) {
  const intake = structuredClone(INTAKE);
  const order = { orderId: 'demo', signed: ['client-brief'], businessRead:
    { file: 'read.md' }, ownerPick: { ids: ['card-1'] } };
  cut(order, intake);
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'met-')),
    'intake.json');
  fs.writeFileSync(file, JSON.stringify(intake));
  return { ...order, intake: { file } };
}

const CUTS = {
  'signed: client-brief': (o) => { o.signed = []; },
  'businessRead.file': (o) => { delete o.businessRead; },
  'picks or ownerPick.ids': (o) => { delete o.ownerPick; },
  'floor.domain.value': (_o, i) => { delete i.floor.domain; },
  'floor.enquiryEmail.value': (_o, i) => { delete i.floor.enquiryEmail; },
  'deliverables.confirmedAt': (_o, i) => {
    delete i.deliverables.confirmedAt; },
  'deliverables.list': (_o, i) => { i.deliverables.list = []; },
};

for (const [need, rows] of Object.entries(MET_BY)) {
  for (const { field } of rows) {
    test(`${need}: without ${field} it stays unmet`, () => {
      const order = orderWith(CUTS[field]);
      assert.deepEqual(metFromSources(order, [need]), []);
      assert.match(unmetLines(order, 'website-brief', [need]).join(),
        new RegExp(field.replaceAll('.', '\\.')));
    });
  }
  test(`${need}: with every field it is met and recorded`, () => {
    const order = orderWith();
    recordMet(order, 'website-brief', [need], '2026-01-02');
    assert.equal(order.needsMet.length, 1);
    const [m] = order.needsMet;
    assert.equal(m.need, need);
    assert.equal(m.at, '2026-01-02');
    assert.deepEqual(m.fields, rows.map((r) => r.field));
    assert.ok(m.sources.length > 0);
    assert.ok(!order.signed.includes(need));
  });
}

test('an order that bought strategy work gets no "met by"', () => {
  const order = { ...orderWith(), services: ['paid-search'] };
  assert.deepEqual(metFromSources(order, Object.keys(MET_BY)), []);
});

test('agency-signed counts only where no client approval is asked', () => {
  const order = { signed: [], awaiting: [{ artifact: 'a' },
    { artifact: 'b' }] };
  const row = { needs: [{ artifact: 'a' },
    { artifact: 'b', clientApproved: true }] };
  assert.deepEqual(agencySigned(order, row), ['a']);
  assert.deepEqual(signedWithSources(order, ['a', 'b'], row), ['a']);
});
