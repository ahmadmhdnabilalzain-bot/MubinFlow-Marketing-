// Every step of the app-look order opens the guides of its own work
// (LEDGER 4zt): read off the step table and the real door.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actionMap } from './lib/actions.mjs';
import { actionsFor, rowOf, stepTable } from './lib/action-steps.mjs';
import { assemble } from './lib/model-door.mjs';
import { DIRECTOR, MAKER } from './lib/app-look/seat.mjs';

// [step as the loop names it, seat, the guide it must open]
const STEPS = [
  ['app-directions-brief-draft', MAKER, 'product-interface.md'],
  ['app-directions-a-draft', MAKER, 'interface-animation.md'],
  ['app-directions-b-repair-draft', MAKER, 'depth-and-richness.md'],
  ['app-directions-review-1', DIRECTOR, 'standards-ui-component.md'],
  ['app-system-draft', MAKER, 'design-system-and-tokens.md'],
  ['app-screens-home-draft', MAKER, 'modals-and-states.md'],
  ['app-judging-1', DIRECTOR, 'standards-ui-component.md']];

const opened = (step, role) => assemble(role, undefined, { step,
  stepKind: /review|judging/.test(step) ? 'review' : 'make',
  service: 'website', byStep: actionsFor([], { step, role }).step,
  actions: actionsFor([], { step, role }).actions, query: 'the app' })
  .pool.guides.opened?.map((x) => x.file) ?? [];

test('each step has a row whose actions are there', () => {
  for (const [step, role] of STEPS) {
    const row = rowOf(step, stepTable(), role);
    assert.ok(row, step);
    for (const a of row.actions) assert.ok(actionMap().actions[a], a);
  }
});

test('each step opens its own guide', () => {
  for (const [step, role, guide] of STEPS) {
    const files = opened(step, role);
    assert.ok(files.some((f) => f.endsWith(guide)),
      `${step}: ${guide} not in ${files.join(', ')}`);
  }
});

test('planted: a step in no row opens no design guide', () => {
  const files = opened('applook-nowhere', MAKER);
  assert.ok(!files.some((f) => f.endsWith('interface-animation.md')));
});
