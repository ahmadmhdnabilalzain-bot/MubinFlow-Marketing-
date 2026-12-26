// 4ul: the social and ads services schedule and publish, so their chat
// and brief may say so. Elsewhere, and with no service named, 4gl stays.
import test from 'node:test';
import assert from 'node:assert/strict';
import { clientTextFaults } from './lib/owner-terms-gate.mjs';
import { marketingOwnerTermClientFaults }
  from '../packages/marketing/src/marketing/owner-terms-gate.ts';
import { draftRefusal } from './claude-seat.mjs';
import { termsOf }
  from '../packages/marketing/src/marketing/services/intake-chat-turn.ts';

const SAY = 'We will schedule and post your pieces once you approve them.';
const GATES = [clientTextFaults, marketingOwnerTermClientFaults];
const ids = (gate, t, where) => gate(t, where).map((f) => f.id);

test('social and ads chats and briefs may say we post', () => {
  for (const gate of GATES) {
    for (const where of ['reply:social-content', 'brief:organic-social',
      'reply:social-campaigns', 'brief:paid-social', 'mail:social-content']) {
      assert.deepEqual(ids(gate, SAY, where), [], where);
    }
  }
  assert.equal(draftRefusal('reply', SAY, [], 'social-content'), null);
});

test('planted: website, logo and unknown places still refuse it', () => {
  for (const gate of GATES) {
    for (const where of ['reply', 'brief', 'reply:', 'reply:website',
      'brief:logo-identity', 'reply:social-content,website']) {
      assert.deepEqual(ids(gate, SAY, where), ['4gl'], where);
    }
  }
  assert.match(draftRefusal('reply', SAY, [], 'website'), /4gl/);
});

test('every other term is still refused in social', () => {
  const bad = { '4qq/4qy': 'We offer you a discount.',
    '4ru': 'UAE VAT is 5% on this order.',
    '4qt': 'I will confirm what hosting would cost.',
    '4kl': 'Our AI writes your posts.' };
  for (const gate of GATES) {
    for (const [id, t] of Object.entries(bad)) {
      assert.ok(ids(gate, t, 'reply:social-content').includes(id), id);
    }
  }
});

test('the intake chat turn passes its service to the gate', () => {
  assert.equal(termsOf({ say: SAY }, [], 'organic-social'), null);
  assert.match(termsOf({ say: SAY }, [], 'website'), /post/);
  assert.match(termsOf({ say: SAY }), /post/);
});
