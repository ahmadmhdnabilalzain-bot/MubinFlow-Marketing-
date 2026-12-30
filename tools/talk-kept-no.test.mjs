// A side's "no" to a ruling is never kept by a door: asked again, after a
// release too, the question reaches the seat. Its yes is kept.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { seatJson } from './lib/site-seat.mjs';
import { HAVE_ASK, keepable } from './lib/talks.mjs';

const NO = { confirmed: false, words: 'Say it again.' };
const YES = { confirmed: true, words: 'I have it.' };

test('a no is not kept, a yes is', () => {
  assert.equal(keepable(HAVE_ASK, JSON.stringify(NO)), false);
  assert.equal(keepable(HAVE_ASK, JSON.stringify(YES)), true);
});

test('the same question after a no reaches the seat again', async () => {
  const cacheDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kept-no-'));
  const replies = [NO, YES];
  let calls = 0;
  const ctx = { cacheDir, seat: async () => {
    calls += 1;
    return JSON.stringify(replies.shift());
  } };
  const spec = { step: 'have', role: 'copywriter', system: 'x',
    task: `The ruling.\n${HAVE_ASK}`, facts: null };
  assert.deepEqual(await seatJson(ctx, spec), NO);
  assert.deepEqual(await seatJson(ctx, spec), YES);
  assert.deepEqual(await seatJson(ctx, spec), YES);
  assert.equal(calls, 2);
});
