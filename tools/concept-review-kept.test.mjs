// A version of the concept the managing director has already reviewed is
// not reviewed, and paid for, again when a stopped `make` is run again.
// Scripted sessions through the real tool host; nothing paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { inOrder, session } from './lib/make-testkit.mjs';
import { scriptedAsk } from './lib/concept-testkit.mjs';
import { good, keptOf, make, prepare, versioned }
  from './lib/concept-flow-kit.mjs';

process.env.MAKE_TEST_UNCHECKED = '1';

const submit = (input) => session(async (r) => {
  await r.dispatch('artifact_submit', input());
  r.emit({ kind: 'message', text: 'Submitted for review.' });
});

test('a stopped run buys no second review of one version', async () => {
  const w = await prepare('rv-kept');
  const asks = scriptedAsk(['approved', 'approved']);
  const one = versioned(good(w, await keptOf()));
  const before = fs.readFileSync(w.file, 'utf8');
  const first = await make(w, {}, inOrder(submit(one)), asks.ask);
  assert.equal(first.code, 0, first.out);
  // stopped before the record was filed: the store keeps the document
  fs.writeFileSync(w.file, before);
  const paid = asks.seen.length;
  const again = await make(w, {}, inOrder(submit(one)), asks.ask);
  assert.equal(again.code, 0, again.out);
  assert.deepEqual(asks.seen.slice(paid).map((t) => t.slice(0, 60)), []);
});
