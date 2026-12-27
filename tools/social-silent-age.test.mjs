// A silent age seat is neither "under 21" nor an empty scene: the silence
// is thrown on for the order's clock, and the next asking is a fresh one.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { noAnswer } from './lib/seat-silence.mjs';
import { makeReader, makeRewriter } from './lib/people-read.mjs';

const silent = async () => { throw noAnswer('the seat gave no answer'); };

test('a silent reading is thrown on, then asked again', async () => {
  let back = false;
  const read = makeReader({ job: 'J', ask: async () => (back
    ? { text: '{"people":false,"under21":false}' } : silent()) });
  await assert.rejects(read('a loaf on a counter'), { noAnswer: true });
  back = true;
  assert.equal((await read('a loaf on a counter')).under21, false);
});

test('a silent rewrite is thrown on, never an empty scene', async () => {
  const rewrite = makeRewriter({ job: 'J', ask: silent });
  await assert.rejects(rewrite('a loaf', 'nobody'), { noAnswer: true });
});
