// W-AD-SCRIPTS and W-PLAN-TRACE share ONE source of truth for the beats
// of a shape: ad-script-shapes.ts (SHAPE_BEATS). This fails if the film
// plan's shapes (script-shapes.mjs) and the script check disagree.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SHAPES } from './lib/script-shapes.mjs';

const real = await import(
  '../packages/engine/src/marketing/ad-script-shapes.ts');

test('the plan registers the real explainer and launch shapes', () => {
  for (const name of ['explainer', 'launch']) {
    assert.deepEqual(SHAPES[name], real.SHAPE_BEATS[name], name);
  }
});

test('the explainer plan beats are the checker beats, in order', () => {
  const ids = SHAPES.explainer.map((b) => b.id.replace(/-\d$/, ''));
  assert.deepEqual(ids, real.BEATS);
});

test('the call to action is the last beat and lasts at most 8 s', () => {
  for (const name of ['explainer', 'launch']) {
    const last = SHAPES[name].at(-1);
    assert.equal(last.id, 'cta');
    assert.equal(last.max, 8);
  }
});

test('every shape name of the check has a plan shape', () => {
  const names = { ad: 'ad', explainer: 'explainer', launch: 'launch',
    testimonial: 'testimonial', 'short-film': 'short film' };
  for (const s of ['ad', 'explainer', 'launch', 'testimonial',
    'short-film']) assert.ok(SHAPES[names[s]], s);
});
