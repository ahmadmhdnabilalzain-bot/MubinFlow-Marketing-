// A stand-in for the model must refuse what the real call would refuse,
// and a model other than the seat's, so that neither hides in a walk.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { refusedAsks, standIn } from './lib/stand-in-ask.mjs';
import { withUsage } from './lib/usage.mjs';

const answer = standIn(async () => 'answered');
const as = (role, q) => withUsage({ role }, () => answer(q));

test('the seat\'s model is answered, with a window suffix too', async () => {
  assert.equal(await as('cro-specialist',
    { model: 'claude-sonnet-5-6' }), 'answered');
  assert.equal(await as('creative-director',
    { model: 'claude-opus-5-6[1m]' }), 'answered');
  assert.equal(refusedAsks().length, 0);
});

test('no model, another model or another seat\'s is refused and kept',
  async () => {
    await assert.rejects(as('cro-specialist', { step: 'contact-check' }),
      /is not called/);
    await assert.rejects(as('cro-specialist', { model: 'claude-haiku-4-5' }),
      /is not called/);
    await assert.rejects(as('cro-specialist', { model: 'claude-opus-5-6' }),
      /org\/runtime\.json gives it claude-sonnet-5-6/);
    const kept = refusedAsks();
    assert.equal(kept.length, 3);
    assert.match(kept[0], /step contact-check.*stand-in-ask\.test\.mjs:\d+/);
    kept.length = 0;
  });
