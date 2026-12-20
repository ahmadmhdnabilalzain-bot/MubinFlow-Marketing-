import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { checkApprovals, loadApprovals, seatFor, nextSeat,
  serviceCoverProblems }
  from './lib/approvals.mjs';
import { approve } from './lib/approval-run.mjs';
import { loadLifecycle } from './lib/split.mjs';

const root = new URL('..', import.meta.url).pathname;
const j = (f) => JSON.parse(fs.readFileSync(`${root}org/${f}`, 'utf8'));
const arts = j('artifacts.json').artifacts;
const org = j('org.json');
const matrix = loadApprovals(root);
const agents = org.agents.map((a) => a.id);
const yes = async (i) => i.kind === 'consult'
  ? { stance: 'approve', reasons: ['fine'] }
  : { verdict: 'approve', reasons: ['fine'] };

test('4rd: the matrix is clean against the catalogue and the org', () => {
  assert.deepEqual(checkApprovals(matrix, arts, org), []);
});

test('4rd: every approval in the lifecycle is made by the seat the '
  + 'matrix names for its matter', async () => {
  const life = loadLifecycle(root, org).data;
  let n = 0;
  for (const a of arts.filter((x) => x.signOff !== null)) {
    const r = await approve({ artifact: a.id, matrix, ask: yes, agents });
    const done = r.records.at(-1);
    assert.equal(r.status, 'signed-off');
    assert.equal(done.kind, 'approval');
    assert.equal(done.decidedBy, seatFor(matrix, a.id));
    assert.equal(done.decidedBy, a.signOff, a.id);
    const row = life.artifacts[a.id];
    if (row.releasedBy === 'agent') {
      assert.equal(row.releaseSeat, seatFor(matrix, a.id), a.id);
    }
    n++;
  }
  assert.equal(n, 80);
});

test('4rd: the matrix names no person and no seat above the chart', () => {
  const seats = Object.values(matrix.matters).flatMap(
    (m) => [m.seat, ...m.consult]);
  for (const s of [...seats, ...Object.keys(matrix.escalation)]) {
    assert.ok(agents.includes(s), s);
  }
  assert.equal(nextSeat(matrix, 'managing-director'), null);
  assert.equal(nextSeat(matrix, 'creative-director'), 'managing-director');
});

function planted(edit) {
  const m = structuredClone(matrix);
  edit(m);
  return checkApprovals(m, arts, org);
}

test('4rd: a planted artefact with no seat is caught', () => {
  const bad = planted((m) => {
    m.matters.creative.artifacts = m.matters.creative.artifacts
      .filter((a) => a !== 'website-concept');
  });
  assert.match(bad.join('\n'), /website-concept: no seat/);
});

test('4rd: a planted person as approver is caught', () => {
  for (const who of ['owner', 'operator', 'lead', 'person']) {
    const bad = planted((m) => { m.matters.copy.seat = who; });
    assert.match(bad.join('\n'), new RegExp(`"${who}" is a person`));
  }
  const bad = planted((m) => { m.matters.copy.consult.push('owner'); });
  assert.match(bad.join('\n'), /"owner" is a person/);
});

test('4rd: a planted wrong seat or wrong escalation is caught', () => {
  assert.match(planted((m) => {
    m.matters.copy.seat = 'account-manager';
  }).join('\n'), /signed off by creative-director/);
  assert.match(planted((m) => {
    m.escalation['creative-director'] = 'account-manager';
  }).join('\n'), /the org chart says managing-director/);
});

test('4rd: the engine refuses a person seat and a client seat', async () => {
  const bad = structuredClone(matrix);
  bad.matters.copy.seat = 'owner';
  await assert.rejects(approve({ artifact: 'copy-deliverable',
    matrix: bad, ask: yes, agents }), /not an agent seat/);
  bad.matters.copy.seat = 'client';
  await assert.rejects(approve({ artifact: 'copy-deliverable',
    matrix: bad, ask: yes, agents }), /not an agent seat/);
});

const services = j('services.json').services;

test('4rd: every artefact of a client service sits in a matter', () => {
  assert.deepEqual(serviceCoverProblems(matrix, services), []);
  for (const id of ['publishing-log', 'engagement-log']) {
    assert.equal(seatFor(matrix, id), 'operations-manager', id);
  }
  assert.equal(seatFor(matrix, 'social-report'), 'performance-lead');
});

test('4rd: a planted artefact of a service with no matter is caught', () => {
  const m = structuredClone(matrix);
  m.matters.performance.artifacts =
    m.matters.performance.artifacts.filter((a) => a !== 'social-report');
  m.noApproval.push('social-report');
  assert.match(serviceCoverProblems(m, services).join('\n'),
    /service organic-social: artifact social-report is in no matter/);
  const extra = [...services, { id: 'new-service',
    artifacts: ['proposal'] }];
  assert.match(serviceCoverProblems(matrix, extra).join('\n'),
    /service new-service: artifact proposal/);
});
