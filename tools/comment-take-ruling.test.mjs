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

/** The runs that follow a spent talk, once the asker's wait is over. */
async function later(t, stands) {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const c = await spent(false, stands);
  t.mock.timers.tick(360 * 60_000);
  await c.run();
  return c;
}

test('a talk left open by the last failed reading is ruled', async (t) => {
  const c = await later(t);
  isRuled(await c.talk(), await c.sent());
});

// no reading came, so no maker can act: the senior has the ruling
test('a ruling that does not stand still reaches the senior', async (t) => {
  const c = await later(t, false);
  isRuled(await c.talk(), await c.sent());
});

/** What a person does on the team page: the matter is marked done. */
const done = async (c) => c.records.put('senior-queue-work',
  'c/a1/unread', { of: (await c.sent()).at, done: { note: 'ask again' } });

/** A ruler whose call breaks three times, the clock moved to each next
 * time: the Account Manager has the row from the third. */
async function thrice(t) {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const c = await spent(true);
  for (const min of [10, 60]) {
    t.mock.timers.tick(min * 60_000);
    await c.run();
  }
  return c;
}

test('a broken ruler is asked by the clock, never left for a person',
  async (t) => {
    const c = await spent(true);
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    assert.equal(c.state.asked, 1);
    await c.run();
    assert.equal(c.state.asked, 1, 'not before its time');
    assert.equal(await c.sent(), undefined, 'nobody is told yet');
    for (const [n, min] of [10, 60, 360, 720].entries()) {
      t.mock.timers.tick(min * 60_000);
      await c.run();
      assert.equal(c.state.asked, n + 2, `at +${min}`);
    }
    const sent = await c.sent();
    assert.equal(sent.seat, 'account-manager');
    assert.match(sent.reasons.join(' '), /asked again by itself/);
    assert.notEqual((await c.talk()).state, 'confirmed');
  });

test('marked done, it is asked once at once, and not without end',
  async (t) => {
    const c = await thrice(t);
    assert.equal(c.state.asked, 3);
    await done(c);
    await c.run();
    await c.run();
    await c.run();
    assert.equal(c.state.asked, 4);
  });

test('once a person acts, the same talk is ruled', async (t) => {
  const c = await thrice(t);
  c.state.down = false;
  await done(c);
  await c.run();
  isRuled(await c.talk(), await c.sent());
  assert.deepEqual(await unreadComments(c.records, 'c'), []);
});
