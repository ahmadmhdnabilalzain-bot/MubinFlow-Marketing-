// The journeys' stand-in reviewer answers as REVIEW_TASK asks: a score,
// the adjustments and its verdict in words. Without the words its talk
// can never be confirmed, and the website walk stops.
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planningSaid } from './lib/interaction-journey-seat.mjs';
import { readReview, REVIEW_TASK } from './lib/interaction-plan.mjs';

test('the stand-in reviewer of a plan says its verdict in words', () => {
  for (const task of [REVIEW_TASK, 'You did not write this module']) {
    const got = readReview(planningSaid({ task }).text);
    assert.ok(JSON.parse(got.reply).words?.trim(), task.slice(0, 40));
  }
});
