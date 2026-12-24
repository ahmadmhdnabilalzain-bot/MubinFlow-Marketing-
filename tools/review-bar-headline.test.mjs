// A website headline never fails by its word count alone (the owner's
// ruling): the director's review bar says so, and holds the word count
// to adverts and posts only.
import assert from 'node:assert/strict';
import test from 'node:test';
import { build } from './lib/review-bar.mjs';

test('the review bar fails no website headline by word count', () => {
  const text = build('.').replace(/\s+/g, ' ');
  assert.match(text, /or more fails on an advert or post/);
  assert.match(text, /no word count alone refuses it/);
});
