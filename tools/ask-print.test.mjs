import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { printOf } from './lib/ask-print.mjs';
import { keepReviews, reviewsOf } from './lib/expand-hold.mjs';

const base = { task: 't', system: 's', files: [Buffer.from('a')],
  model: 'm', size: '4:5', language: 'en', round: 1, ruling: 'r' };

test('each ingredient of an ask changes its fingerprint', () => {
  const was = printOf(base);
  const other = { task: 'u', system: 'v', files: [Buffer.from('b')],
    model: 'n', size: '9:16', language: 'ar', round: 2, ruling: 'q' };
  for (const [k, v] of Object.entries(other)) {
    assert.notEqual(printOf({ ...base, [k]: v }), was, k);
  }
});

test('the same ingredients in another order are the same ask', () => {
  const turned = Object.fromEntries(Object.entries(base).reverse());
  assert.equal(printOf(turned), printOf(base));
});

test('an ingredient that cannot be read is refused', () => {
  assert.throws(() => printOf({ render: () => 1 }), /fingerprint/);
});

test('a kept review of one text is not taken for another of that version',
  () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kept-'));
    const file = path.join(dir, 'review-1.md');
    fs.writeFileSync(file, 'VERDICT: approved\nSCORE: 95/100');
    keepReviews(dir, 2, [file], 'text one');
    assert.equal(reviewsOf(dir, 2, file, 'text one').reviews.length, 1);
    assert.equal(reviewsOf(dir, 2, file, 'text two').reviews.length, 0);
    // a later version still carries the earlier one's words
    fs.writeFileSync(file, 'VERDICT: changes-asked\nThe headline.');
    keepReviews(dir, 2, [file], 'text one');
    assert.equal(reviewsOf(dir, 3, file, 'text two').reviews.length, 1);
  });
