// The loader-intro and keys-scroll blocks are reachable from an order
// (W-WEB-ADAPT, LEDGER 4vy): placed from data-mf-block and props,
// refused in words when the order cannot support them, bundled, and
// mounted in a real Chromium.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble, summaryOf } from './lib/web-assemble.mjs';
import { ADAPTERS, UNPLACEABLE } from './lib/web-runtime/registry.mjs';
import { manifestOf } from './lib/web-keys-check.mjs';

test('keys-scroll has an adapter; the loader is held back (no '
  + 'preloader on a built site)', () => {
  assert.ok(ADAPTERS['keys-scroll'], 'keys-scroll has no adapter');
  assert.equal(UNPLACEABLE['keys-scroll'], undefined);
  assert.match(summaryOf(), /- keys-scroll:/);
  // the owner's rule of 21 December: no preloader or loading screen
  assert.match(UNPLACEABLE['loader-intro'], /no preloader/);
  assert.doesNotMatch(summaryOf(), /- loader-intro:/);
});



