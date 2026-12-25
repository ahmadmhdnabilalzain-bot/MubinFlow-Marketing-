// A stand-in for the model must refuse what the real call would refuse,
// and a model other than the seat's, so that neither hides in a walk.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loopConfig, loopModels } from './lib/gen-loop-config.mjs';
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

test('the loop\'s own steps run on the loop\'s models, whatever the seat',
  async () => {
    const { draft, review } = loopModels(loopConfig());
    const on = (role, step, model) => as(role, { step, model });
    assert.equal(await on('cro-specialist', 'review', review), 'answered');
    assert.equal(await on('creative-director', 'draft', draft), 'answered');
    assert.equal(await on('creative-director', 'adjust', draft), 'answered');
    // the other step's model, or a step outside the loop, is refused
    await assert.rejects(on('cro-specialist', 'draft', review), /gives it/);
    await assert.rejects(on('cro-specialist', 'contact-check', review),
      /gives it/);
    refusedAsks().length = 0;
  });
