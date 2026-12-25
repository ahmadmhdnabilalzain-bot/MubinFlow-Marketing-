// A resumed make files a record with no new run: the job log is still
// written (LEDGER 4lc, 4yn).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { refOf } from './lib/visual-flow-filing.mjs';

test('with no run the first version is named', () => {
  assert.equal(refOf('website-concept', undefined), 'website-concept-v1');
  assert.equal(refOf('website-concept', { version: 3 }),
    'website-concept-v3');
});
