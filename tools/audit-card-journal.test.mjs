// A model answer the step cannot read is never kept in the journal: the
// next run asks again, and readable answers are still asked only once.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runCardStep } from './lib/card-steps.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';
import { draftCards } from './lib/concept-cards.mjs';
import { rankSystem } from './lib/concept-select.mjs';
import { FRESH_SYSTEM } from './lib/fresh-eyes.mjs';

const step = (file, deps) => runCardStep('concept-cards', { file, deps,
  jobNumber: 'job-1' });

const kinds = { writer: (q) => /## Your lens:/.test(q.task),
  reader: (q) => q.system === FRESH_SYSTEM,
  ranker: (q) => q.system === rankSystem };

for (const [name, is] of Object.entries(kinds)) {
  test(`an unreadable ${name} answer is asked again`, async () => {
    const file = cardOrder();
    const { deps } = standInDeps(file);
    const real = deps.ask;
    let garbled = true;
    deps.ask = async (q) => (garbled && is(q)
      ? { text: 'I could not finish', costUsd: 0 } : real(q));
    const first = await step(file, deps).catch((e) => ({ ok: false,
      message: e.message }));
    assert.equal(first.ok, false);
    garbled = false;
    const r = await step(file, deps);
    assert.equal(r.ok, true, r.message);
  });
}

test('a paid writer answer that cannot be read is still priced',
  async () => {
    const file = cardOrder();
    const { default: fs } = await import('node:fs');
    const order = JSON.parse(fs.readFileSync(file, 'utf8'));
    const r = await draftCards(order, { job: 'job-1',
      models: { cd: 'claude-opus-5-6', sonnet: 'claude-sonnet-5-6' },
      ask: async () => ({ text: 'no json', costUsd: 0.25 }) });
    assert.deepEqual(r.seats.map((s) => s.costUsd), [0.25, 0.25, 0.25]);
  });
