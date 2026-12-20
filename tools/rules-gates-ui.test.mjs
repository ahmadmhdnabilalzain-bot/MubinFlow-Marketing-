// LEDGER 4tn: every banned-pattern gate fails on its planted fault and
// passes its clean sample, so no gate in the register is a name only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RULE_GATES } from './lib/rules-gates-ui.mjs';

test('gate ids are unique and each has its samples', () => {
  const ids = RULE_GATES.map((g) => g.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const g of RULE_GATES) {
    assert.ok(g.text && g.fault?.text && g.clean?.text, g.id);
    assert.ok(g.exts.includes(g.fault.ext), `${g.id} fault ext`);
  }
});

for (const g of RULE_GATES) {
  test(`${g.id} fails its planted fault and passes the clean text`, () => {
    const run = (s) => g.detect({ text: s.text, ext: s.ext,
      rel: s.rel ?? `x${s.ext}` });
    assert.ok(run(g.fault).length > 0, `${g.id}: fault not found`);
    assert.deepEqual(run(g.clean), [], `${g.id}: clean text flagged`);
  });
}
