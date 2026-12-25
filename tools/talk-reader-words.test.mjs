// The reader's talk on a piece (social-order-judge): the director's turns
// are its own replies, and a ruling against the piece reaches the writer.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run } from './talk-probes/stranger-buyer.mjs';

const bySeat = (t, seat) => t.turns.filter((x) => x.by === seat
  && ['ask', 'again', 'confirm'].includes(x.kind)).map((x) => x.text);

test('the director speaks for itself, never code or JSON', async () => {
  const { done, talks } = await run({ takes: 1 });
  await done;
  const said = bySeat(talks()[0], 'creative-director');
  assert.deepEqual(said, ['Say who it is for.', 'I take it.']);
});

test('a ruling against the piece reaches the writer', async () => {
  const sent = [];
  const { done, talks } = await run({ takes: 99, stands: false, sent });
  await done;
  assert.match(sent.at(-1), /The second version goes\./);
  assert.ok(talks()[0].acted, 'the new version was not filed as the act');
});
