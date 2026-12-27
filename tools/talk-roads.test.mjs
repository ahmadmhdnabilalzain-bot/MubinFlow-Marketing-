// No channel without a way back: each tools channel of
// org/talk-channels.json has its road in org/talk-roads.json, or a written
// reason why it has none; and each road carries each of its channels from
// held, through the alarm and its answer, to the step going on.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';
import { heldRoad, releaseLogo } from './lib/logo-held.mjs';
import { withOutcome } from './lib/run-outcome.mjs';
import { heldMake, releasePiece } from './lib/social-held.mjs';
import { held, reasked, reopen } from './lib/talk-ruling.mjs';
import { keepJson, readKept } from './lib/talks.mjs';

const { heldTalk, world, WORDS } = await import('./lib/held-testkit.mjs');
const { MarketingConsult } = await import(
  '../packages/contract/src/marketing-consult.ts');

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../${f}`,
  import.meta.url), 'utf8'));
// marked for the app, and opened by the tools on a client's work too
// (talk-roads-opened.test)
const ALSO_TOOLS = ['hand-over', 'floor-judge', 'build-review',
  'arabic-approve'];
const tools = read('org/talk-channels.json').channels
  .filter((c) => c.gate === 'tools' || ALSO_TOOLS.includes(c.id))
  .map((c) => c.id);
const { roads, noRoad } = read('org/talk-roads.json');
const TEMPLATE = await heldTalk('t:1');

/** A held talk of `channel` in the folder, and a step that cannot go on
 * while it holds, failing as tools fail: by an answer or by a throw. */
function stepOn(dir, channel) {
  const file = path.join(dir, 'docs', `${channel}.json`);
  keepJson(file, { talks: [{ ...TEMPLATE, id: `${channel}:1`, channel }] });
  const s = { made: 0, id: `${channel}:1`,
    talk: () => readKept(file).talks[0] };
  s.run = async () => {
    if (held(s.talk())) throw new Error('the step could not go on');
    s.made += 1;
    return { ok: true };
  };
  return s;
}

const released = (s) => assert.ok(s.talk().turns.some((u) => u.released
  && u.text === WORDS), s.id);

async function website(channel) {
  const w = world({});
  const s = stepOn(w.dir, channel);
  w.step(async () => {
    const got = await withOutcome(w.order, s.run, 'WL-15');
    if (!got.ok) throw Object.assign(new Error(got.message),
      { held: got.held?.[0] });
  });
  assert.equal(await w.tick(0), 'held', channel);
  const alarms = await w.alarms();
  assert.equal(alarms.length, 1, channel);
  await w.answer(alarms[0].subject);
  assert.equal(await w.tick(1), 'done', channel);
  released(s);
  assert.equal(s.made, 1, channel);
  assert.deepEqual(w.rows(), [], channel);
}

/** The folder roads: rows out, the answer in, the step again. The runner
 * and alarm of each are proved in its own bridge test. */
const folder = (road, release) => async (channel) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'road-'));
  const s = stepOn(dir, channel);
  const got = await road(dir, 'o1', s.run);
  assert.equal(got.code, 'held', channel);
  assert.deepEqual(got.held.map((r) => r.matter), [s.id]);
  assert.equal((await road(dir, 'o1', s.run)).held.length, 1, channel);
  await release(dir, 'o1', { matter: s.id, words: WORDS, by: 'person' });
  released(s);
  assert.equal((await road(dir, 'o1', s.run)).ok, true, channel);
  assert.equal(s.made, 1, channel);
};

const BY_ROAD = { website, logo: folder(heldRoad, releaseLogo),
  social: folder(heldMake, releasePiece) };

test('every tools channel has a road, or a written reason', () => {
  assert.deepEqual([...Object.keys(roads), ...Object.keys(noRoad)].sort(),
    [...tools].sort());
  for (const [id, road] of Object.entries(roads)) {
    assert.ok(BY_ROAD[road], `${id}: no road ${road}`);
  }
  for (const [id, n] of Object.entries(noRoad)) {
    assert.ok(n.why && n.startedBy, `${id}: say why and who starts it`);
    if (n.servesClient) {
      assert.equal(n.owner, 'operations-manager', id);
    }
  }
});

for (const [channel, road] of Object.entries(roads)) {
  test(`${channel} on the ${road} road: held, answered, goes on once`,
    () => BY_ROAD[road](channel));
}

const scratch = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sweep-'));
const fails = async () => ({ ok: false, code: 'failed', message: 'no' });

test('a talk merely open holds nothing, another order is not held, and a '
  + 'step that went on is not swept', async () => {
  const dir = scratch();
  const other = scratch();
  const young = { ...TEMPLATE, id: 'copy-review:2', state: 'open',
    turns: TEMPLATE.turns.slice(0, 1), asks: {} };
  keepJson(path.join(dir, 'talks-p1.json'), [young]);
  stepOn(other, 'copy-review');
  assert.equal((await heldRoad(dir, 'o1', fails)).code, 'failed');
  stepOn(dir, 'wish-check');
  assert.equal((await heldRoad(dir, 'o1', async () => ({ ok: true }))).ok,
    true);
  assert.ok(!fs.existsSync(path.join(dir, 'held.json')));
});

test('a talk file nobody can read is an alarm, and its answer does not '
  + 'break on it', async () => {
  const dir = scratch();
  fs.writeFileSync(path.join(dir, 'talks-p1.json'), '[{"turns": ');
  const got = await heldRoad(dir, 'o1', fails);
  assert.deepEqual([got.code, got.held.map((r) => r.matter)],
    ['held', ['talks-p1.json']]);
  await releaseLogo(dir, 'o1', { matter: 'talks-p1.json', words: WORDS,
    by: 'person' });
  assert.equal((await heldRoad(dir, 'o1', fails)).code, 'held');
});

/** What a tool's talk carries that the contract has no room for. These
 * four and no other: the contract is strict, so a fifth fails. */
const EXTRAS = ['channel', 'asks', 'readStopped', 'settledOn'];

function readsBack(t, why) {
  const rest = Object.fromEntries(Object.entries(t)
    .filter(([k]) => !EXTRAS.includes(k)));
  const got = MarketingConsult.safeParse({ ...rest, channel: 'consult' });
  assert.ok(got.success, `${why}: ${got.error?.message}`);
}

test('a talk of every tools kind reads by the talk contract: held, asked '
  + 'again, released and held after a second read', () => {
  assert.ok(tools.length >= 40, `${tools.length} tools kinds`);
  for (const id of tools) {
    const t = { ...TEMPLATE, id: `${id}:1`, channel: id };
    const again = reasked(t, '2026-12-25T10:00:00.000Z');
    readsBack(t, `${id} held`);
    readsBack(again, `${id} asked again`);
    // an alarm's answer is signed by a seat (the alarm contract's `by`)
    readsBack(reopen(t, WORDS, 'account-manager'), `${id} released`);
    readsBack({ ...t, readStopped: t.turns.length }, `${id} second read`);
    assert.throws(() => readsBack({ ...t, fifth: 1 }, id), /fifth/);
  }
});
