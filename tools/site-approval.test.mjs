// The one client approval (W-SITE-DOCS): all waiting documents in one
// step, each at its exact version; a remade one is asked again alone; a
// page that showed an older version is refused.
import test from 'node:test';
import assert from 'node:assert/strict';
import { approvalFaults, clientApproved, signedWithSite, SITE_APPROVED,
  siteApproval, staleShown, standsOn } from './lib/site-approval.mjs';
import { signoffProblems } from './lib/make-rules.mjs';

const wait = (artifact, version = 1) => ({ artifact, version, doc: 'd' });

test('only the copy waits for the client; our papers never do', () => {
  assert.deepEqual(SITE_APPROVED, ['website-copy']);
  const order = { signed: ['website-brief', 'arabic-brand-sheet'],
    awaiting: [wait('website-copy', 2)] };
  const step = siteApproval(order);
  assert.deepEqual(step.due.map((d) => [d.artifact, d.version]),
    [['website-copy', 2]]);
  assert.deepEqual([step.blocked, step.approved], [[], []]);
});

test('a copy not yet waiting holds the step', () => {
  const step = siteApproval({ signed: [], awaiting: [] });
  assert.deepEqual(step.blocked, ['website-copy']);
});

test('a version the page did not show is refused', () => {
  const step = { due: [wait('website-copy', 2)] };
  assert.deepEqual(staleShown(step, undefined), []);
  assert.deepEqual(staleShown(step, 'website-copy=2'), []);
  assert.match(staleShown(step, 'website-copy=1').join(), /signoff-stale/);
  assert.match(staleShown(step, '').join(), /signoff-stale/);
});

const BRIEF = 'website-copy';
const make = (artifact = BRIEF) => ({ artifact, kind: 'make' });
const signOff = (artifact = BRIEF, more) => ({ artifact, kind: 'sign-off',
  role: 'client', typed: 'yes', version: 1, at: '2026-12-22T10:00:00+04:00',
  ...more });
const state = (records, more) => ({ signed: [BRIEF], awaiting: [], records,
  ...more });

test('approved is the client\'s typed sign-off, nothing less', () => {
  assert.equal(clientApproved(state([make(), signOff()]), BRIEF), true);
  assert.equal(clientApproved(state([make(), signOff(BRIEF,
    { role: 'owner' })]), BRIEF), true);
  for (const bad of [{ typed: undefined }, { role: 'operations-manager' }]) {
    assert.equal(clientApproved(state([make(), signOff(BRIEF, bad)]),
      BRIEF), false);
  }
  assert.equal(clientApproved(state([make()]), BRIEF), false);
});

test('a remake, a hand edit, a return or a new wait ends it', () => {
  const ok = [make(), signOff()];
  const ended = [state([...ok, make()]),
    state([{ ...make(), handEdited: ['docs/a.json'] }, signOff()]),
    state(ok, { docChanges: [{ artifact: BRIEF, version: 1,
      at: '2026-12-22T11:00:00+04:00' }] }),
    state(ok, { awaiting: [wait(BRIEF, 2)] }),
    state(ok, { signed: [] })];
  for (const order of ended) {
    assert.equal(clientApproved(order, BRIEF), false);
  }
  assert.equal(clientApproved(state(ok, { docChanges: [{ artifact: BRIEF,
    version: 1, at: '2026-12-22T09:00:00+04:00' }] }), BRIEF), true);
});

test('a copy only our seats signed is blocked, by name', () => {
  const order = { signed: ['website-copy', 'measurement-plan'],
    awaiting: [], records: [make(), signOff(BRIEF,
      { role: 'creative-director', typed: undefined })] };
  const step = siteApproval(order);
  assert.deepEqual([step.due, step.blocked, step.approved],
    [[], ['website-copy'], []]);
});

test('a seat\'s earlier sign-off does not stop the client\'s own', () => {
  const ctx = { isWord: () => true, agents: [] };
  const why = (artifact, awaiting) => signoffProblems({ signed: [artifact],
    awaiting, records: [] }, artifact, 'yes', 'Client', ctx).join();
  assert.doesNotMatch(why(BRIEF, [wait(BRIEF)]), /already signed/);
  assert.match(why(BRIEF, []), /signoff-signed/);
  assert.match(why('measurement-plan', [wait('measurement-plan')]),
    /signoff-signed/);
});

test('a change whose date cannot be read counts as a later return', () => {
  for (const at of [undefined, 'soon']) {
    assert.equal(clientApproved(state([make(), signOff()],
      { docChanges: [{ artifact: BRIEF, at }] }), BRIEF), false);
  }
});

const OWN = { judgeBy: 'owner', ownSite: true };
const SINCE = '2026-12-22T10:00:00+04:00';
const waits = SITE_APPROVED.map((a) => ({ ...wait(a), since: SINCE }));

test('4yx: our own site is built without waiting for the owner', () => {
  const order = { ...OWN, signed: [], records: [], awaiting: waits };
  assert.deepEqual(approvalFaults(order), []);
  assert.equal(clientApproved(order, BRIEF), false);
  // a client's order waits, and so does a document our seats never signed
  assert.equal(approvalFaults({ ...order, ownSite: false }).length, 1);
  assert.equal(approvalFaults({ ...order, judgeBy: undefined }).length, 1);
  assert.deepEqual(approvalFaults({ ...order, awaiting: [] }),
    ['the client has not approved website-copy']);
});

test('4yx: approving the finished site approves what was read in it', () => {
  const built = { artifact: 'website-build', kind: 'make',
    at: '2026-12-22T12:00:00+04:00' };
  const order = { ...OWN, signed: [], awaiting: waits,
    records: [make(BRIEF), built] };
  const next = signedWithSite(order, { at: '2026-12-22T14:00:00+04:00' });
  assert.equal(clientApproved(next, BRIEF), true);
  assert.deepEqual(next.awaiting, []);
  // a copy made after the build was never seen, so it still waits
  const late = { ...order, awaiting: [{ ...waits[0],
    since: '2026-12-22T13:00:00+04:00' }] };
  assert.equal(signedWithSite(late, { at: SINCE }), late);
  const client = { ...order, judgeBy: undefined };
  assert.equal(signedWithSite(client, { at: SINCE }), client);
});

test('4yx: every step before the build may stand on them too', async () => {
  const { earlyFaults } = await import('./visual-flow.mjs');
  const about = (o) => earlyFaults(o, 'website-design')
    .filter((x) => /website-copy|website-brief/.test(x));
  const order = { ...OWN, signed: ['client-brief'], records: [],
    awaiting: waits, scenario: 'new' };
  assert.deepEqual(about(order), []);
  assert.ok(standsOn(order).includes('website-copy'));
  assert.deepEqual(order.signed, ['client-brief'], 'nothing is signed');
  // a client's order, and a text our seats never signed, still wait
  assert.ok(about({ ...order, judgeBy: undefined }).length > 0);
  assert.ok(about({ ...order, awaiting: [] }).length > 0);
});
