// A silent seat in the interaction step is thrown on,
// so the step loop counts no try and its clock asks again. It is never
// handed back as a failed step.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { entries } from './lib/interaction-index.mjs';
import { deps, scratch } from './lib/interaction-testkit.mjs';
import { interactionStep } from './lib/website-interaction.mjs';
import { accountFault, noAnswer } from './lib/seat-silence.mjs';

const errors = () => [noAnswer('the seat gave no answer'),
  accountFault('the key was refused')];

test('the interaction step throws a silent seat on', async (t) => {
  for (const err of errors()) {
    const d = { ...deps(entries()), ask: async () => { throw err; } };
    await assert.rejects(interactionStep(scratch(t).ctx, d),
      (e) => e === err);
  }
});
