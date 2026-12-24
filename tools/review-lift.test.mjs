// LEDGER 4ym, 4yq, 5bl: the owner lifts the review hold (4ua) for the
// reviews of his own site's order only. Every other order, version
// before them, seat and step stays held.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { lifecycleOf } from './lib/gen-loop-lifecycle.mjs';
import { liftFor } from './lib/review-lift.mjs';

const REPO = path.resolve(import.meta.dirname, '..');
const real = JSON.parse(fs.readFileSync(path.join(REPO,
  'org/gen-loop.json'), 'utf8'));
const runs = () => fs.mkdtempSync(path.join(os.tmpdir(), 'lift-'));
const step = (o = {}) => ({ kind: 'sign-off', artifact: 'client-brief',
  version: 9, agent: 'account-manager', runsDir: runs(),
  jobNumber: 'INT-mubinflow-ae-site', ...o });
const LIFT = real.reviewHold.lifts[0];

test('the one named step opens, on the owner\'s quoted words', () => {
  assert.equal(real.reviewHold.held, true, 'the hold itself stands');
  // 4yq, 5bl: every review of this one order, an entry each
  const site = real.reviewHold.lifts.filter((e) => !e.pieces
    && !e.artifacts);
  for (const e of site) {
    assert.equal(e.order, 'mubinflow-ae-site');
    assert.equal(e.lifted_by, 'owner');
    assert.ok(['4ym', '4yq', '5bl'].includes(e.ledger), e.ledger);
    assert.deepEqual(liftFor(real, step({ ...e, kind: 'sign-off' })),
      { ledger: e.ledger, words: e.words });
  }
  assert.deepEqual(liftFor(real, step()), { ledger: '4ym',
    words: LIFT.words });
});

test('every other order, document, version, seat and step stays held',
  () => {
    for (const other of [{ jobNumber: 'INT-another-order' },
      { jobNumber: 'C-0001-J001' }, { artifact: 'website-concept' },
      { version: 15 }, { version: 8 }, { agent: 'creative-director' },
      { kind: 'start' }, { kind: 'submit' }]) {
      assert.equal(liftFor(real, step(other)), null, JSON.stringify(other));
    }
  });

test('no owner, no words, no date, or words the ledger does not hold: '
  + 'held', () => {
  const with_ = (patch) => ({ reviewHold: { held: true,
    lifts: [{ ...LIFT, ...patch }] } });
  for (const bad of [{ lifted_by: 'lead' }, { words: '' }, { date: '' },
    { words: 'run every review' }, { ledger: '9zz' }, { ledger: '4yf' }]) {
    assert.equal(liftFor(with_(bad), step()), null, JSON.stringify(bad));
  }
  assert.equal(liftFor({ reviewHold: { held: true } }, step()), null);
});

test('a lift is spent by the one review it ran', () => {
  const s = step();
  fs.writeFileSync(path.join(s.runsDir,
    'client-brief-account-manager-sign-off.loop.json'), JSON.stringify({
    ownerLift: { ledger: '4ym' }, docVersion: 9 }));
  assert.equal(liftFor(real, s), null);
});

test('the loop holds the sign-off unless lifted, and records the lift',
  () => {
    const at = (spec) => lifecycleOf({ ...spec }, { loop: real },
      ['website']);
    const open = at(step());
    assert.equal(open.held, false);
    const rec = open.record({ ok: true, model: 'm' });
    assert.equal(rec.ownerLift.words, LIFT.words);
    assert.equal(rec.docVersion, 9);
    assert.equal(at(step({ artifact: 'website-concept' })).held, true);
    assert.equal(at(step({ version: 15 })).held, true);
  });

test('a caller that names no run folder or job stays held', () => {
  assert.equal(liftFor(real, step({ runsDir: undefined })), null);
  assert.equal(liftFor(real, step({ jobNumber: 'task-id' })), null);
});

test('the runner and the host pass the step the lift is matched on', () => {
  const read = (f) => fs.readFileSync(path.join(REPO, f), 'utf8');
  assert.match(read('packages/runner/src/runner.ts'),
    /version: t\.version,[\s\S]{0,160}runsDir: cfg\.liftStep\?\.runsDir/);
  assert.match(read('tools/lib/make-host.mjs'),
    /liftStep: \{ jobNumber: spec\.jobNumber, runsDir: spec\.runsDir \}/);
});
