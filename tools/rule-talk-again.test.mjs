// The same fault raised after its talk ended is a talk of its own.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answerRead, hearRead, openReads, raiseRead }
  from './lib/rule-talks.mjs';

test('a confirmed talk does not swallow a later same raise', async () => {
  const s = { talks: [], draft: { id: 'c1', by: 'copywriter' },
    last: { findings: [{ why: 'a mark' }], answers: [] } };
  const o = { ask: async () => ({
    text: '{"settled":true,"words":"It stands."}' }) };
  await raiseRead(o, s);
  await answerRead(o, s);
  await hearRead(o, s, true);
  assert.deepEqual(s.talks.map((t) => t.state), ['confirmed']);
  await raiseRead(o, s);
  assert.deepEqual(s.talks.map((t) => t.state), ['confirmed', 'open']);
  assert.ok(openReads(s.talks));
  await answerRead(o, s);
  await hearRead(o, s, true);
  assert.deepEqual(s.talks.map((t) => t.state),
    ['confirmed', 'confirmed']);
});
