// An approval counts for the version of the document it was given on,
// and not once that document has been sent back since.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { approveCommand } from './lib/approve-command.mjs';
import { trailProblems } from './lib/approval-gate.mjs';
import { seatFor, loadApprovals } from './lib/approvals.mjs';
import { withApproval } from './lib/picture-judge.mjs';

const ART = 'marketing-strategy';
const root = new URL('..', import.meta.url).pathname;
const SEAT = seatFor(loadApprovals(root), ART);
const signOff = { artifact: ART, role: SEAT, kind: 'sign-off' };
const approval = { kind: 'approval', artifact: ART, seat: SEAT };
const back = { kind: 'return', artifact: ART, seat: SEAT };

test('a return filed after the approval cancels it', () => {
  const faults = trailProblems({ approvals: [approval, back] }, signOff);
  assert.equal(faults.length, 1);
  assert.match(faults[0], /sent back/);
});

test('an approval filed after the return stands', () => {
  assert.deepEqual(trailProblems({ approvals: [back, approval] },
    signOff), []);
});

test('an approval of one version does not sign the next', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'av-'));
  const doc = path.join(dir, 'doc.json');
  fs.writeFileSync(doc, '{"v":1}');
  let order = { signed: [], records: [{ artifact: ART, kind: 'make',
    role: 'brand-strategist', files: [doc] }] };
  const log = console.log;
  console.log = () => {};
  try {
    await approveCommand('o.json', ART, {}, {
      read: () => structuredClone(order), write: (_f, o) => { order = o; },
      needsOf: () => ({ needs: [] }),
      ask: async () => ({ verdict: 'approve', reasons: ['good'] }) });
  } finally { console.log = log; }
  assert.deepEqual(trailProblems(order, signOff), []);
  fs.writeFileSync(doc, '{"v":2}');
  const faults = trailProblems(order, signOff);
  assert.equal(faults.length, 1);
  assert.match(faults[0], /another version/);
});

test('a review after a return files a fresh approval', () => {
  const step = 'website-concept-pictures';
  const old = { approvals: [{ kind: 'approval', artifact: step,
    seat: 'creative-director' }, { kind: 'return', artifact: step,
    seat: 'creative-director' }] };
  assert.equal(withApproval(old, step, 'now').approvals.length, 3);
  const kept = { approvals: [old.approvals[0]] };
  assert.equal(withApproval(kept, step, 'now').approvals.length, 1);
});

const ruled = (more) => ({ approvals: [approval], talks: [{
  id: `approval-return:${ART}:1`, asker: SEAT, to: 'copywriter',
  state: 'confirmed', stands: false, ...more }] });

test('a ruling that does not stand holds the sign-off until acted on',
  () => {
    const faults = trailProblems(ruled(), signOff);
    assert.equal(faults.length, 1);
    assert.match(faults[0], /ruled and not acted on/);
  });

test('the same ruling, acted on, holds nothing', () => {
  assert.deepEqual(trailProblems(ruled({ acted: true }), signOff), []);
});
