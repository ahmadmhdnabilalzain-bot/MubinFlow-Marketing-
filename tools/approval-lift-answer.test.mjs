// The approval road's answer to the two seats of a "stands" is read: what
// its door adds for its own books is no word of the seat's.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { seatAsk } from './lib/approval-seats.mjs';
import { saidOfSeat } from './lib/approval-talks.mjs';
import { lifting } from './lib/had-testkit.mjs';
import { listOf } from './lib/lift-ask.mjs';

test('a seat\'s list comes through the approval door', async () => {
  const review = 'The tone is heavy.';
  const task = 'x\n--- the sentences ---\n1. The tone is heavy\n'
    + '--- the work ---\nwork';
  const ask = seatAsk({ root: new URL('..', import.meta.url).pathname,
    docOf: () => 'doc', call: async (a) => ({ model: a.model,
      text: lifting(a.task), costUsd: 0.1 }) });
  const got = await ask({ kind: 'lift', seat: 'creative-director',
    artifact: 'copy-deliverable', task });
  assert.equal(listOf(saidOfSeat(got), review)?.length, 1);
});
