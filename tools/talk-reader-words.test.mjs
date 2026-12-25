// The reader's talk on a piece (social-order-judge): a ruling against the
// piece reaches the writer, and only a new version is filed as its act.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run } from './talk-probes/stranger-buyer.mjs';

test('a ruling against the piece reaches the writer', async () => {
  const sent = [];
  const { done, talks } = await run({ takes: 99, stands: false, sent });
  await done;
  assert.match(sent.at(-1), /The second version goes\./);
  assert.ok(talks()[0].acted, 'the new version was not filed as the act');
});
