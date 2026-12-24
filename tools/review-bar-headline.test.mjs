// A website headline never fails by its word count alone (the owner's
// ruling): the director's review bar may not say that it does.
import assert from 'node:assert/strict';
import test from 'node:test';
import { build } from './lib/review-bar.mjs';

test('the review bar fails no headline by word count', () => {
  const text = build('.').replace(/\s+/g, ' ');
  assert.doesNotMatch(text, /words or more fails/);
  assert.match(text, /never fails by its word count alone/);
});
