// After the last failed reading the talk left open is ruled, both sides
// say they have the ruling, and it goes to the senior with the case (5df).
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { COMMENTS, MOST_TRIES, fileComment, takeComment,
  unreadComments } from './lib/comment-take.mjs';

const RULING = 'Enlarge the hero photo.';

/** A comment whose reading fails to the last try; `down` says whether
 * the ruling call fails when first made. */
async function spent(down, stands = true) {
  const data = new Map();
  const records = { get: async (k, id) => structuredClone(
    data.get(`${k}/${id}`)),
  put: async (k, id, v) => data.set(`${k}/${id}`, structuredClone(v)),
  list: async (k, at) => [...data].filter(([x]) => x.startsWith(`${k}/${at}`))
    .map(([, value]) => ({ value: structuredClone(value) })) };
  const state = { down };
  // the reader answers; the maker's own run fails every time
  const ask = async (q) => {
    if (q.role === 'copywriter' && q.system.includes('Confirm or not')) {
      throw new Error('the maker run failed');
    }
    if (state.down && q.system.includes('Rule on')) throw new Error('503');
    return { text: q.system.includes('Rule on') ? ruled(RULING, stands)
      : q.system.includes('this ruling') ? had('I have the ruling.')
        : '{"changes_piece":true,"about_piece":["bigger"]}' };
  };
  await fileComment(records, { client: 'c', id: 'a1',
    words: 'bigger photo', service: 'social', at: '2026-01-01' });
  const run = async () => {
    for (const row of await unreadComments(records, 'c')) {
      await takeComment({ records, ask, model: 'm', row });
    }
  };
  for (let n = 0; n < MOST_TRIES; n++) await run();
  return { records, run, state,
    talk: async () => (await records.get(COMMENTS, 'c/a1')).talks[0],
    sent: () => records.get('senior-queue', 'c/a1/unread') };
}

function isRuled(t, sent) {
  assert.equal(t.state, 'confirmed');
  assert.equal(t.turns.filter((x) => x.kind === 'ruling').length, 1);
  assert.equal(new Set(t.turns.filter((x) => x.kind === 'confirm')
    .map((x) => x.by)).size, 2);
  assert.ok(sent.reasons.includes(RULING), sent.reasons.join('; '));
}

test('a talk left open by the last failed reading is ruled', async () => {
  const c = await spent(false);
  isRuled(await c.talk(), await c.sent());
});

// no reading came, so no maker can act: the senior has the ruling
test('a ruling that does not stand still reaches the senior', async () => {
  const c = await spent(false, false);
  isRuled(await c.talk(), await c.sent());
});

test('a ruling that could not be had is had by the next run', async () => {
  const c = await spent(true);
  assert.notEqual((await c.talk()).state, 'confirmed');
  c.state.down = false;
  await c.run();
  isRuled(await c.talk(), await c.sent());
  assert.deepEqual(await unreadComments(c.records, 'c'), []);
});
