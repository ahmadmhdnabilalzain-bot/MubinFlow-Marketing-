// LEDGER 5dm: our old website order is gone, so no program falls back to
// its folder; an order is named or the program refuses.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ownSite } from './lib/own-site.mjs';

test('with no order named, our own site is refused in words', (t) => {
  const had = process.env.MF_OWN_SITE;
  t.after(() => {
    if (had === undefined) delete process.env.MF_OWN_SITE;
    else process.env.MF_OWN_SITE = had;
  });
  delete process.env.MF_OWN_SITE;
  assert.throws(ownSite, /no order filed: set MF_OWN_SITE/);
  process.env.MF_OWN_SITE = 'jobs/x';
  assert.equal(ownSite(), 'jobs/x');
});
