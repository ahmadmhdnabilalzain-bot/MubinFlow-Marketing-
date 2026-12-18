// The owner's drop of concepts reaches the lessons loop by code
// (LEDGER 4lb), with the owner's reason, and keeps the concepts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'tsx/esm/api';

// The tool imports TypeScript; load it as `node --test` runs it.
register();
const { dropConcepts } = await import('./drop-concepts.mjs');

const concept = (id) => ({ id, status: 'approved',
  sectorCheck: { passed: true, note: 'ok' } });
const doc = () => ({ body: { landingConcepts: ['a', 'b', 'c'].map(concept),
  conceptComments: [] } });
const REASON = 'All five carry one headline, one screen and one message.';
const opts = { client: 'client-x', order: 'C-0001-J001', ids: ['a', 'b'],
  reason: REASON,
  at: '2026-12-16T10:00:00.000Z' };

test('the concepts stay, dropped, with the owner\'s reason', () => {
  const r = dropConcepts(doc(), opts);
  const by = (id) => r.doc.body.landingConcepts.find((c) => c.id === id);
  assert.equal(r.doc.body.landingConcepts.length, 3);
  assert.equal(by('a').status, 'dropped');
  assert.equal(by('a').rejectedWhy, REASON);
  assert.equal(by('c').status, 'approved');
  assert.equal(r.doc.body.conceptComments.filter((m) => m.by === 'owner')
    .length, 2);
});

test('they become one lesson candidate with the reason as evidence', () => {
  const { lessons } = dropConcepts(doc(), opts);
  assert.equal(lessons.length, 1);
  const l = lessons[0];
  assert.equal(l.status, 'proposed');
  assert.equal(l.trigger, 'client-amend');
  assert.equal(l.proposedBy, 'account-manager');
  assert.equal(l.client, 'client-x');
  assert.ok(l.quotes.join(' ').includes(REASON));
});

test('an unknown concept or an empty reason is refused', () => {
  assert.throws(() => dropConcepts(doc(), { ...opts, ids: ['zz'] }),
    /not concepts of this job: zz/);
  assert.throws(() => dropConcepts(doc(), { ...opts, reason: ' ' }),
    /reason is needed/);
});

test('the drop files every concept shown as a showing (LEDGER 4nz)', () => {
  const r = dropConcepts(doc(), opts);
  assert.deepEqual(r.shown.shown, ['a', 'b', 'c']);
  assert.equal(r.shown.order, 'C-0001-J001');
  assert.equal(r.shown.step, 'website-concept');
  assert.equal(r.shown.picked, null);
});
