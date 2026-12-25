// Concepts do not start with a must-have missing (LEDGER 5bw): the order
// gate reads the signed intake's needs. A planted open must is refused.
import test from 'node:test';
import assert from 'node:assert/strict';
import { signedIntakeProblems } from './lib/intake-gate.mjs';

const need = (status, must = true) => ({ id: 'screens',
  what: 'Screens of the booking app', must, status });
const open = (needs) => signedIntakeProblems({ needs })
  .filter((p) => p.startsWith('still needed'));

test('an open must-have is named and refused', () => {
  assert.deepEqual(open([need('open')]), ['still needed before work '
    + 'starts: Screens of the booking app (screens)']);
});

test('a met must-have, or an open nice-to-have, is not', () => {
  assert.deepEqual(open([need('met'), need('open', false)]), []);
});
