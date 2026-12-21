import test from 'node:test';
import assert from 'node:assert/strict';
import { ownerTermsFaults } from './lib/owner-terms-gate.mjs';
import { withoutMakerLine } from './lib/maker-line.mjs';

const ids = (t) => ownerTermsFaults(t, ['4sv']).map((f) => f.id);
const LINE = 'MubinFlow is made by QuotesDone Technologies.';

test('the signed maker line, taken out by its holder, passes', () => {
  assert.deepEqual(ids(withoutMakerLine(`Words.\n${LINE}`, LINE)), []);
});

test('without it every bare use of the brand is refused', () => {
  for (const line of [LINE, 'MubinFlow is the best.',
    'Try MubinFlow today.']) assert.deepEqual(ids(line), ['4sv']);
});
