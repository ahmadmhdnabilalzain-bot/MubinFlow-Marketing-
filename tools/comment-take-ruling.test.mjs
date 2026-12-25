// After the last failed reading the talk left open is ruled, both sides
// say they have the ruling, and it goes to the senior with the case (5df).
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { COMMENTS, MOST_TRIES, fileComment, takeComment }
  from './lib/comment-take.mjs';

const RULING = 'Enlarge the hero photo.';

test('a talk left open by the last failed reading is ruled', async () => {
  const data = new Map();
  const records = { get: async (k, id) => structuredClone(
    data.get(`${k}/${id}`)),
  put: async (k, id, v) => data.set(`${k}/${id}`, structuredClone(v)),
  list: async () => [] };
  const asked = [];
  // the reader answers; the maker's own run fails every time
  const ask = async (q) => {
    if (q.role === 'copywriter' && q.system.includes('Confirm or not')) {
      throw new Error('the maker run failed');
    }
    asked.push(q.system);
    return { text: q.system.includes('Rule on') ? RULING
      : q.system.includes('Say in one line') ? 'I have the ruling.'
        : '{"changes_piece":true,"about_piece":["bigger"]}' };
  };
  const key = await fileComment(records, { client: 'c', id: 'a1',
    words: 'bigger photo', service: 'social', at: '2026-01-01' });
  for (let n = 0; n < MOST_TRIES; n++) {
    await takeComment({ records, ask, model: 'm',
      row: await records.get(COMMENTS, key) });
  }
  const [t] = (await records.get(COMMENTS, key)).talks;
  assert.equal(t.state, 'confirmed');
  assert.equal(t.turns.filter((x) => x.kind === 'ruling').length, 1);
  assert.equal(new Set(t.turns.filter((x) => x.kind === 'confirm')
    .map((x) => x.by)).size, 2);
  const sent = await records.get('senior-queue', 'c/a1/unread');
  assert.ok(sent.reasons.includes(RULING), sent.reasons.join('; '));
});
