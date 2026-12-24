// A Places lookup is written to the spend ledger at its true price, and
// every picture asked for is priced.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { bookLookup, FREE_A_MONTH } from './lib/places-book.mjs';
import { estimateCall } from './lib/usage-meter.mjs';

test('free inside the first thousand of a month, priced after', () => {
  const env = { MF_SPEND_ROOT: fs.mkdtempSync(path.join(os.tmpdir(), 'pb-')) };
  const at = { job: 'INT-x', step: 'social-rivals', role: 'r' };
  assert.equal(bookLookup({ ...at, requests: FREE_A_MONTH - 1 }, env)
    .costUsd, 0);
  assert.equal(bookLookup({ ...at, requests: 3 }, env).costUsd, 0.07);
});

test('four pictures asked for are priced as four', () => {
  const ask = (n) => estimateCall({ provider: 'fal', method: 'POST',
    path: '/blackforestlabs/flux-3.1/text-to-image', bytes: 0,
    json: { num_images: n } });
  assert.ok(ask(1).micros > 0);
  assert.equal(ask(4).micros, 4 * ask(1).micros);
});
