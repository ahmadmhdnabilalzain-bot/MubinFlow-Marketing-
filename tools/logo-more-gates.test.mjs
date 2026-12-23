// LEDGER 4ta: each logo gate that reads a mark's SVG fails on its planted
// fault and passes a clean sample.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LOGO_MORE } from './lib/logo-more-gates.mjs';

test('there are logo gates to plant faults in', () => {
  assert.ok(LOGO_MORE.length > 0);
});

for (const g of LOGO_MORE) {
  test(`${g.id} fails its planted fault and passes the clean mark`, () => {
    const run = (s) => g.detect({ text: s.text, ext: s.ext,
      rel: s.rel ?? `x${s.ext}` });
    assert.ok(run(g.fault).length > 0, `${g.id}: fault not found`);
    assert.deepEqual(run(g.clean), [], `${g.id}: clean mark flagged`);
  });
}
