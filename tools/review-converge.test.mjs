// Review of w-converge-apply: each test shows a fault that was found.
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkFirstOf } from './lib/make-host.mjs';
import { docTodo, gated } from './lib/visual-flow-make.mjs';
import { gateBrief } from './lib/gate-rules.mjs';
import { changedPaths } from './lib/make-concept-reviews.mjs';

test('am-40: a test switch never lifts the check in a real run', () => {
  assert.equal(checkFirstOf({}), true);
  assert.equal(checkFirstOf({ MAKE_TEST_UNCHECKED: '1' }), true);
  assert.equal(checkFirstOf({ MAKE_TEST_UNCHECKED: '1',
    NODE_TEST_CONTEXT: 'child-v8' }), false);
});

test('am-39: a made document\'s maker is told to check first and '
  + 'is given its gates', () => {
  for (const art of ['client-brief', 'assessment-website', 'x-other']) {
    assert.match(docTodo(art), /artifact_check/, art);
    assert.ok(docTodo(art).length < 700, art);
    const t = gated('shared', art, { client: 'x' });
    assert.match(t, /\[produced, 4pt\]/, art);
    assert.match(t, /\[brief-counts, am-13\]/, art);
  }
});

test('4xx: no maker is told to use a tool it may not hold', () => {
  const t = gateBrief('client-brief', {}, 'maker');
  assert.match(t, /When `artifact_patch` is among your tools/);
});

test('4xx: a changed field outside the concepts is named too', () => {
  const a = { landingConcepts: [{ id: 'c1', headline: 'x' }],
    footer: { text: 'one' } };
  const b = { landingConcepts: [{ id: 'c1', headline: 'y' }],
    footer: { text: 'two' } };
  assert.deepEqual(changedPaths(a, b),
    ['footer.text', 'landingConcepts.c1.headline']);
});
