// A silent seat in the interaction step is thrown on,
// so the step loop counts no try and its clock asks again. It is never
// handed back as a failed step.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { entries } from './lib/interaction-index.mjs';
import { deps, scratch } from './lib/interaction-testkit.mjs';
import { interactionStep } from './lib/website-interaction.mjs';
import { accountFault, noAnswer } from './lib/seat-silence.mjs';

test('the interaction step throws a silent seat on', async (t) => {
  const thrownBy = (err) => interactionStep(scratch(t).ctx,
    { ...deps(entries()), ask: async () => { throw err; } })
    .then(() => null, (e) => e);
  const silent = noAnswer('the seat gave no answer');
  const refused = accountFault('the key was refused');
  assert.equal(await thrownBy(silent), silent);
  assert.equal(await thrownBy(refused), refused);
});
