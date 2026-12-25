// An agent that still quotes the old package sizes is a fault (5dj).
import assert from 'node:assert/strict';
import test from 'node:test';
import { factFaults } from './social-briefing-check.mjs';

test('the old sizes of 16 and 30 a month are caught', () => {
  for (const said of ['16 pieces a month', 'sixteen posts per month',
    '30 pieces a month', 'thirty posts every month']) {
    for (const pkg of [1, 2]) {
      assert.equal(factFaults([`You get ${said}.`], pkg).length, 1,
        `${said}, package ${pkg}`);
    }
  }
});

test("today's own size is still no fault", () => {
  assert.equal(factFaults(['That is twelve posts a month.'], 1).length, 0);
  assert.equal(factFaults(['That is 24 pieces a month.'], 2).length, 0);
});
