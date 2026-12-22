// The one client approval (W-SITE-DOCS): all waiting documents in one
// step, each at its exact version; a remade one is asked again alone; a
// page that showed an older version is refused.
import test from 'node:test';
import assert from 'node:assert/strict';
import { clientApproved, siteApproval, staleShown }
  from './lib/site-approval.mjs';
import { signoffProblems } from './lib/make-rules.mjs';

const wait = (artifact, version = 1) => ({ artifact, version, doc: 'd' });

test('the three wait as one step; none is marked approved', () => {
  const order = { signed: [], awaiting: [wait('website-brief'),
    wait('arabic-brand-sheet'), wait('website-copy')] };
  const step = siteApproval(order);
  assert.equal(step.due.length, 3);
  assert.deepEqual([step.blocked, step.approved, order.signed],
    [[], [], []]);
});

test('a change to one re-asks that one only', () => {
  const signed = ['website-brief', 'arabic-brand-sheet'];
  const step = siteApproval({ signed, awaiting: [wait('website-copy', 2)],
    records: signed.map((a) => ({ artifact: a, kind: 'sign-off',
      role: 'client', typed: 'yes' })) });
  assert.deepEqual(step.due.map((d) => [d.artifact, d.version]),
    [['website-copy', 2]]);
  assert.deepEqual(step.approved, ['website-brief', 'arabic-brand-sheet']);
});

test('a document not yet waiting holds the step', () => {
  const step = siteApproval({ signed: [],
    awaiting: [wait('website-brief')] });
  assert.deepEqual(step.blocked, ['arabic-brand-sheet', 'website-copy']);
});

test('a version the page did not show is refused', () => {
  const step = { due: [wait('website-copy', 2)] };
  assert.deepEqual(staleShown(step, undefined), []);
  assert.deepEqual(staleShown(step, 'website-copy=2'), []);
  assert.match(staleShown(step, 'website-copy=1').join(), /signoff-stale/);
  assert.match(staleShown(step, '').join(), /signoff-stale/);
});

const BRIEF = 'website-brief';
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

test('a document only our seats signed is blocked, by name', () => {
  // the shape of the real order: two waiting, the copy signed by a seat
  const order = { signed: ['website-copy', 'measurement-plan'],
    awaiting: [wait('arabic-brand-sheet', 2), wait('website-brief', 4)],
    records: [make(), signOff(BRIEF, { role: 'operations-manager',
      typed: undefined }), make('website-copy'),
    signOff('website-copy', { role: 'creative-director',
      typed: undefined })] };
  const step = siteApproval(order);
  assert.deepEqual([step.due.length, step.blocked, step.approved],
    [2, ['website-copy'], []]);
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
