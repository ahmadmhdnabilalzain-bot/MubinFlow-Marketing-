// Every step of the app-look order has a row for its own work
// (LEDGER 4zt), read off the step table.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actionMap } from './lib/actions.mjs';
import { actionsFor, rowOf, stepTable } from './lib/action-steps.mjs';
import { DIRECTOR, MAKER } from './lib/app-look/seat.mjs';

// [step as the loop names it, seat]
const STEPS = [
  ['app-directions-brief-draft', MAKER],
  ['app-directions-a-draft', MAKER],
  ['app-directions-b-repair-draft', MAKER],
  ['app-directions-review-1', DIRECTOR],
  ['app-system-draft', MAKER],
  ['app-screens-home-draft', MAKER],
  ['app-judging-1', DIRECTOR]];

test('each step has a row whose actions are there', () => {
  for (const [step, role] of STEPS) {
    const row = rowOf(step, stepTable(), role);
    assert.ok(row, step);
    for (const a of row.actions) assert.ok(actionMap().actions[a], a);
  }
});
