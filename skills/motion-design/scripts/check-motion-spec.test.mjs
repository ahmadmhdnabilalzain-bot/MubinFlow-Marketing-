import test from 'node:test';
import assert from 'node:assert/strict';
import { checkSpec, easingToken, loadRanges } from './check-motion-spec.mjs';

const ranges = {
  easings: { 'out-quart': 'cubic-bezier(.25,1,.5,1)',
    'out-expo': 'cubic-bezier(.16,1,.3,1)', linear: 'linear',
    standard: 'cubic-bezier(.2,0,0,1)', 'in-out': 'cubic-bezier(.65,0,.35,1)' },
  families: { 'out-quart': ['out-quart', 'out-expo', 'standard'],
    linear: ['linear'] },
  techniques: {
    'hover-lift': { ms: [120, 240], ease: 'out-quart', scrollLinked: false },
    'scroll-progress-bar': { ms: [0, 0], ease: 'linear', scrollLinked: true },
  },
};
const row = (o) => ({ technique: 'hover-lift', durationMs: 180,
  easing: 'cubic-bezier(.25,1,.5,1)', reduced: 'no lift', ...o });

test('flags a duration, an easing and a missing reduced variant', () => {
  const r = checkSpec([row({ durationMs: 600, easing: 'ease-in',
    reduced: '' })], ranges);
  assert.deepEqual(r.findings.map((f) => f.rule).sort(),
    ['duration', 'easing', 'reduced-missing']);
  assert.equal(r.ok, false);
});

test('accepts the exact range ends and a near-match curve', () => {
  const r = checkSpec([row({ durationMs: 120 }), row({ durationMs: 240,
    easing: 'cubic-bezier(0.26, 1, 0.5, 1)' })], ranges);
  assert.deepEqual(r.findings, []);
  assert.equal(r.checked, 2);
});

test('scroll-linked rows take no duration; exits stay short', () => {
  const r = checkSpec([{ technique: 'scroll-progress-bar', durationMs: 300,
    easing: 'linear', reduced: 'kept' }, row({ exitMs: 170 }),
  { technique: 'nope', durationMs: 1 }], ranges);
  assert.deepEqual(r.findings.map((f) => f.rule),
    ['scroll-linked-duration', 'exit-longer', 'unknown-technique']);
});

test('the real ranges file loads and maps a curve to its token', () => {
  const real = loadRanges();
  assert.ok(Object.keys(real.techniques).length >= 80);
  assert.equal(easingToken('cubic-bezier(.16, 1, .3, 1)', real), 'out-expo');
  assert.equal(easingToken('wobble', real), null);
});
