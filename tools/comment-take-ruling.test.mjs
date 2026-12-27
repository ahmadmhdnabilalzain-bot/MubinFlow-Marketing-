// After the last failed reading the talk left open is ruled, both sides
// say they have the ruling, and it goes to the senior with the case (5df).
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { COMMENTS, MOST_TRIES, fileComment, takeComment,
  unreadComments } from './lib/comment-take.mjs';

const RULING = 'Enlarge the hero photo.';
const HANDED = 'The reading of this comment was handed on: bigger photo';

/** A comment whose reading fails to the last try; `down` says whether
 * the ruling call fails when first made. */
async function spent(down, stands = true) {
  const data = new Map();
  const records = { get: async (k, id) => structuredClone(
    data.get(`${k}/${id}`)),
  put: async (k, id, v) => data.set(`${k}/${id}`, structuredClone(v)),
  list: async (k, at) => [...data].filter(([x]) => x.startsWith(`${k}/${at}`))
    .map(([, value]) => ({ value: structuredClone(value) })) };
  const state = { down, asked: 0 };
  // the reader answers; the maker's own run fails every time
  const ask = async (q) => {
    if (q.role === 'copywriter' && q.system.includes('Confirm or not')) {
      throw new Error('the maker run failed');
    }
    if (q.system.includes('Rule on')) state.asked += 1;
    if (state.down && q.system.includes('Rule on')) throw new Error('503');
    // a bigger photo is a matter of the crop
    const lift = lifting(q.task, { [HANDED]: 'crop' });
    if (lift) return { text: lift };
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

/** What a person does on the team page: the matter is marked done. */
const done = async (c) => c.records.put('senior-queue-work',
  'c/a1/unread', { of: (await c.sent()).at, done: { note: 'ask again' } });

test('two asks, then it waits for a person, not for the next run',
  async () => {
    const c = await spent(true);
    assert.equal(c.state.asked, 2);
    await c.run();
    await c.run();
    assert.equal(c.state.asked, 2, 'asked again with nobody acting');
    assert.notEqual((await c.talk()).state, 'confirmed');
    assert.match((await c.sent()).reasons.join(' '), /mark it done/);
  });

// a clock that does not move still files each matter apart
test('marked done in the same instant, it is not asked without end',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: 1000 });
    const c = await spent(true);
    await done(c);
    await c.run();
    await c.run();
    assert.equal(c.state.asked, 4);
  });

test('marked done, it is asked twice more and waits again', async () => {
  const c = await spent(true);
  await done(c);
  await c.run();
  await c.run();
  assert.equal(c.state.asked, 4);
});

test('once a person acts, the same talk is ruled', async () => {
  const c = await spent(true);
  c.state.down = false;
  await done(c);
  await c.run();
  isRuled(await c.talk(), await c.sent());
  assert.deepEqual(await unreadComments(c.records, 'c'), []);
});
