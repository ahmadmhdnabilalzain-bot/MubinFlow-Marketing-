// The website guide goes with every making, planning and judging call of
// the site, and with the plan of its pictures; a call without it is
// refused before it is paid (the owner's rule check, 2026-12-24).
import test from 'node:test';
import assert from 'node:assert/strict';
import { actionsFor } from './lib/action-steps.mjs';
import { actionMap } from './lib/actions.mjs';
import { openingPlanProblem, openingProblem, SITE_GUIDE }
  from './lib/opening-guides.mjs';

const STEPS = ['website-concept', 'concept-new', 'concept-judge',
  'website-design', 'website-visuals', 'website-build',
  'website-build-system', 'website-build-design-pass', 'concept-cards',
  'card-preview', 'cards-preview'];
const opened = (files) => ({ opened: files.map((file) => ({ file })) });
const NB = 'docs/benchmarks/makers/picture-nano-banana-3.md';

test('each site step adds the website guide, whole', () => {
  for (const step of STEPS) {
    const { actions } = actionsFor(['picture-product'], { step,
      role: 'generation-specialist', order: 'x' });
    assert.ok(actions.includes('website-guide'), step);
  }
  const row = actionMap().actions['website-guide'];
  for (const list of [row.guides, row.judgeGuides]) {
    assert.deepEqual(list, SITE_GUIDE.map((f) => [f]));
  }
});

test('a site call with a guide short is refused; others are not', () => {
  assert.equal(openingProblem('website-design', opened(SITE_GUIDE)), null);
  assert.match(openingProblem('website-design', opened(
    SITE_GUIDE.slice(1))), /owner-guide\.md/);
  assert.match(openingProblem('website-concept', undefined), /guide/);
  assert.equal(openingProblem('client-brief', undefined), null);
});

test('a site picture needs its plan to carry the guide and the '
  + 'maker\'s', () => {
  const line = (files) => [{ callId: 'p', outcome: 'ok',
    pool: { guides: opened(files) } }];
  const ask = (files) => openingPlanProblem('website-visuals',
    'fal-ai/nano-banana-3/edit', 'p', line(files));
  assert.equal(ask([...SITE_GUIDE, NB]), null);
  assert.match(ask(SITE_GUIDE), /nano-banana-3/);
  assert.match(ask([NB]), /owner-guide/);
  assert.equal(openingPlanProblem('film-frames', 'x', 'p', []), null);
});
