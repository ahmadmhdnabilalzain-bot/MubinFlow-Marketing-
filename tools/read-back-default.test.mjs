// The read-back is on by default for an order opened on a signed
// intake: no step before the client confirms the page (LEDGER 4kg).
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { init } from './lib/visual-flow-init.mjs';
import { signedIntake } from './lib/intake-testkit.mjs';
import { holdProblems } from './lib/order-holds.mjs';
import { briefYesReadBack, confirmReadBack, factsOf, readBackHolds,
  recordReadBack }
  from './lib/read-back.mjs';
import { pageOf, TALKS } from './lib/readback-testkit.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'read-back-default-'));
const isWord = (t) => String(t).trim().toLowerCase() === 'confirmed';
const opened = (name, extra = {}) => {
  const intake = path.join(dir, `${name}-intake.json`);
  fs.writeFileSync(intake, JSON.stringify(signedIntake()));
  const file = path.join(dir, `${name}.json`);
  init(file, { intake, job: 'client', client: 'demo-bakery', ...extra });
  return JSON.parse(fs.readFileSync(file, 'utf8'));
};
/** The stub translator's answer, recorded as the seat's. */
const restated = (order) => {
  const facts = factsOf(order);
  return recordReadBack(order, { summary: pageOf(facts), facts },
    { talks: TALKS }).order;
};
const held = (o, step = 'business-read') => holdProblems(o, step);

test('read-back: an order on a signed intake is held until the client '
  + 'confirms the read-back', () => {
  const order = opened('held');
  assert.equal(order.readBackRequired, true, 'on with no option given');
  assert.match(held(order)[0], /no read-back of the signed brief/);
  assert.deepEqual(held(order, 'client-brief'), [], 'the brief is free');
  const asked = restated(order);
  assert.equal(asked.readBack.status, 'awaiting-client');
  assert.match(held(asked)[0], /client has not yet confirmed/);
  const no = confirmReadBack(asked, 'banana', 'c', isWord);
  assert.ok(no.problems, 'a word that is not confirming does nothing');
  const yes = confirmReadBack(asked, 'Confirmed', 'The client', isWord);
  assert.deepEqual(held(yes.order), [], 'released by the typed word');
});

test('read-back: a stand-in brief is exempt', () => {
  const order = { client: 'x', standIn: { file: 'brief.md' } };
  assert.deepEqual(held(order), []);
});

test('a planted bypass is caught: no flag, forged record, stale brief',
  () => {
    const order = opened('plant');
    const { readBackRequired: _f, ...noFlag } = order;
    assert.match(held(noFlag)[0], /no read-back/, 'the flag is removed');
    const forged = { ...order, readBack: { status: 'confirmed',
      factsHash: 'deadbeef', facts: factsOf(order), talks: TALKS } };
    assert.match(held(forged)[0], /changed since the client confirmed/);
    const mine = { ...order, readBack: { ...restated(order).readBack,
      status: 'confirmed' } };
    assert.deepEqual(held(mine), [], 'the honest record is not held');
    const f = JSON.parse(fs.readFileSync(order.intake.file, 'utf8'));
    f.brandSource = { kind: 'existing', colours: [{ hex: 'ABCDEF' }] };
    fs.writeFileSync(order.intake.file, JSON.stringify(f));
    assert.match(held(mine)[0], /changed since the client confirmed/);
    const said = { ...restated(order) };
    said.readBack = { ...said.readBack, status: 'held', diff: [{
      fact: 'colours' }], faults: [] };
    assert.match(held(said)[0], /disagrees with the brief/);
  });

test('the one yes to the whole brief stands as the read-back', () => {
  const order = { client: 'demo', intake: { kind: 'chat' },
    readBackRequired: true, languages: ['en'] };
  assert.match(readBackHolds(order, 'concepts')[0], /held-by-read-back/);
  const yes = briefYesReadBack(order,
    { by: 'u-1', at: '2026-12-20T09:00:00.000Z', hash: 'a'.repeat(64) });
  assert.deepEqual(readBackHolds(yes, 'concepts'), []);
  assert.equal(yes.readBack.confirmedBy, 'u-1');
  // a brief that changes afterwards is held again
  assert.match(readBackHolds({ ...yes, languages: ['en', 'ar'] },
    'concepts')[0], /changed since/);
});

test('the one yes keeps the read-back talks already on file', () => {
  const talks = [{ id: 'read-back:1', state: 'open' }];
  const yes = { by: 'Sara', at: '2026-12-30T10:00:00+04:00', hash: 'h' };
  const out = briefYesReadBack({ client: 'c', readBack: { talks } }, yes);
  assert.deepEqual(out.readBack.talks, talks);
});
