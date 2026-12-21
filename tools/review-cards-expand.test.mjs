// Review of W-CARDS-APP: a refused or unfiled expansion is asked again.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { cardExpandStep } from './lib/card-expand-step.mjs';
import { cardOrder } from './lib/card-steps-testkit.mjs';

function picked() {
  const file = cardOrder({
    ownerPick: { card: { id: 'c1' } } });
  const docs = path.join(path.dirname(file), 'docs');
  fs.mkdirSync(docs, { recursive: true });
  fs.writeFileSync(path.join(docs, 'concept-cards.json'),
    JSON.stringify({ kept: [{ id: 'c1', filled: { headline: 'x' } }] }));
  return file;
}
const run = (file, expand) => cardExpandStep({ file, deps: { expand },
  jobNumber: 'J-1' });

test('a refusal is not replayed for ever', async () => {
  const file = picked();
  let asked = 0;
  const expand = async () => {
    asked += 1;
    return asked === 1 ? { ok: false, code: 'failed', message: 'held' }
      : { concept: { headline: 'x' }, costUsd: 0, model: 'stand-in' };
  };
  assert.equal((await run(file, expand)).ok, false);
  assert.equal((await run(file, expand)).ok, true);
  assert.equal(asked, 2);
});
