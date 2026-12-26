// The website road of a held talk, whole: the order's own loop, the real
// website port and its releaseRow. Held, one alarm; answered (or the clock
// for a silent side); the same seat asked again; confirmed; the order goes
// on. The seats are scripted: no model.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { world, WORDS } from './lib/held-testkit.mjs';
import { withOutcome } from './lib/run-outcome.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';
import { keepJson, readKept } from './lib/talks.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

/** A website step whose ruled talk waits on the writer's confirmation. */
function scene() {
  const s = { fixed: false, asked: [], made: 0 };
  const w = world({});
  const file = path.join(w.dir, 'docs', 'copy-talks.json');
  keepJson(file, { talks: [{ id: 'copy-review:1', channel: 'copy-review',
    asker: 'creative-director', to: 'copywriter', client: 'mubinflow',
    state: 'open', question: 'the heading', asks: {},
    turns: [{ by: 'creative-director', kind: 'ask', text: 'the heading',
      at: '2026-12-21T07:00:00Z' }] }] });
  const have = async (who) => {
    s.asked.push(who);
    return s.fixed ? had('I have it.') : '';
  };
  const run = async () => {
    const value = readKept(file, null);
    await unfinished({ talks: value.talks, matter: 'copy-review',
      file: w.order, order: 'WL-15',
      save: async () => keepJson(file, value), at: () => w.now(),
      rule: async () => ruled('Say the hour.', true), have,
      confirm: async () => (s.fixed ? had('It stands.') : '') });
    s.made += 1;
    return { ok: true };
  };
  w.step(async () => {
    const got = await withOutcome(w.order, run, 'WL-15');
    if (!got.ok) throw Object.assign(new Error(got.message),
      { held: got.held?.[0] });
  });
  return Object.assign(w, { s, talk: () => readKept(file, null).talks[0],
    put: (t) => keepJson(file, { talks: [t] }) });
}

/** The talk ruled on, its writer not yet heard from: held by silence. */
async function silentScene() {
  const w = scene();
  const t = w.talk();
  w.put({ ...t, state: 'answered', ruler: 'managing-director', turns: [
    ...t.turns, { by: 'managing-director', kind: 'ruling', text: 'Stands.',
      at: '2026-12-21T07:30:00Z' }] });
  assert.equal(await w.tick(0), 'held');
  assert.equal((await w.alarms()).length, 1);
  assert.equal(w.s.made, 0);
  return w;
}

const goneOn = async (w, before) => {
  assert.equal(w.talk().state, 'confirmed');
  assert.ok(w.s.asked.length > before, 'the silent side was not asked');
  assert.equal(w.s.made, 1);
  assert.deepEqual(w.rows(), []);
};

test('a held website talk: answered, asked again, confirmed, the order '
  + 'goes on', async () => {
  const w = await silentScene();
  const before = w.s.asked.length;
  w.s.fixed = true;
  await w.answer((await w.alarms())[0].subject);
  assert.equal(await w.tick(1), 'done');
  await goneOn(w, before);
  assert.ok(w.talk().turns.some((u) => u.released && u.text === WORDS));
});

test('a silent website talk comes back by the clock, nobody answering',
  async () => {
    const w = await silentScene();
    const before = w.s.asked.length;
    w.s.fixed = true;
    assert.equal(await w.tickAt(11), 'done');
    await goneOn(w, before);
  });
