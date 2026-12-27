// Every kind of talk (org/talk-channels.json), by where a talk of it is
// kept, is on exactly one of the two clocks. A new kind fails until it is
// placed.
//   home 'folder' (an order or job folder): the order tools' clock
//     (lib/held-sweep.mjs, lib/talk-due.mjs, order-held.ts)
//   home 'app' (the app's own talk records): the app's clock
// A kind no clock takes up says why in the register (`notClocked`).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { sweepHeld } from './lib/held-sweep.mjs';
import { keepJson } from './lib/talks.mjs';

const { marketingMemoryStore, marketingTalkHold } = await import(
  '../packages/marketing/src/marketing/index.ts');
const { marketingTalkOpen } = await import(
  '../packages/engine/src/marketing/index.ts');
const { FLOOR_TALKS_FILE, floorFiledTalks, floorResumed } = await import(
  '../packages/marketing/src/marketing/services/floor-guide-resume.ts');
const { channels } = JSON.parse(fs.readFileSync(new URL(
  '../org/talk-channels.json', import.meta.url), 'utf8'));

/** Kinds the engine files in job folders, each with the test of that. */
const ALSO_IN_FOLDERS = {
  'arabic-approve': { only: true, test: 'tools/arabic-gate-clock.test.mjs' },
  'floor-judge': { only: false, test: 'tools/floor-release.test.mjs' },
};
const NOT_CLOCKED = {
  'floor-guide': 'filed in its own run\'s talks.json: a re-run resumes',
  'read-back': 'not clocked, deleted in merge 3',
};

const homes = (c) => {
  if (c.id in NOT_CLOCKED) return [];
  const also = ALSO_IN_FOLDERS[c.id];
  if (c.gate === 'tools' || also?.only) return ['folder'];
  return also ? ['app', 'folder'] : ['app'];
};
const CLOCK = { folder: 'tools', app: 'app' };
const table = channels.flatMap((c) => homes(c).map((home) => (
  { id: c.id, home, clock: CLOCK[home], road: c.road })));

test('each kind has a home and its one clock, or is named', () => {
  const rows = table.map((r) => `${r.id}@${r.home}`);
  assert.equal(new Set(rows).size, rows.length);
  assert.deepEqual(channels.filter((c) => !homes(c).length).map((c) => c.id),
    Object.keys(NOT_CLOCKED));
  const lost = table.filter((r) => r.home === 'app' && r.road !== 'app');
  assert.deepEqual(lost, []);
});

test('the register itself names what no clock takes up', () => {
  assert.deepEqual(channels.filter((c) => c.notClocked).map((c) => c.id),
    ['floor-guide']);
});

test('each name here is a kind, and each folder kind has its test', () => {
  const ids = new Set(channels.map((c) => c.id));
  assert.deepEqual([...Object.keys(NOT_CLOCKED),
    ...Object.keys(ALSO_IN_FOLDERS)].filter((id) => !ids.has(id)), []);
  for (const { test: file } of Object.values(ALSO_IN_FOLDERS)) {
    assert.ok(fs.existsSync(new URL(`../${file}`, import.meta.url)), file);
  }
});

test('no app-only kind files its talks in a job folder', () => {
  const filed = /\b(talkShelf|onGateShelf|keepJson)\b/;
  const lost = channels.filter((c) => homes(c).join() === 'app'
    && (c.sites ?? []).some((f) => f.startsWith('tools/')
      && filed.test(fs.readFileSync(new URL(`../${f}`, import.meta.url),
        'utf8')))).map((c) => c.id);
  assert.deepEqual(lost, []);
});

/** A talk held by silence, as either home keeps it. */
function silent(channel) {
  const t = marketingTalkOpen({ id: `${channel}:1`, client: 'demo-bakery',
    channel: 'consult', opener: 'creative-director', to: 'copywriter',
    question: 'the heading' }, '2026-12-25T09:00:00Z');
  return { ...t, turns: [...t.turns, { by: 'copywriter', kind: 'event',
    text: 'copywriter gave no confirmation.', at: '2026-12-25T09:00:00Z',
    refusal: true, silent: true }] };
}

test('a talk of one home is never taken up by the other clock', async () => {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'homes-'));
  const dir = path.join(jobs, 'w1');
  fs.mkdirSync(dir);
  const file = path.join(dir, 'order.json');
  const store = marketingMemoryStore();
  const inApp = silent('floor-judge');
  assert.equal((await store.create('demo-bakery', 'consult', inApp)).ok,
    true);
  // the tools' clock reads folders only: no row for the app's talk
  assert.deepEqual(sweepHeld(file, 'w1')([]), []);
  assert.ok(!fs.existsSync(path.join(dir, 'held.json')));
  // and the app's records know nothing of a folder's talk
  keepJson(path.join(dir, 'talks-p1.json'), [silent('floor-judge')]);
  sweepHeld(file, 'w1');
  const kept = await store.list('demo-bakery', 'consult', () => true);
  assert.deepEqual(kept.records.map((r) => r.record), [inApp]);
  assert.match(await marketingTalkHold(store, 'demo-bakery'), /1 talk/);
  assert.match(fs.readFileSync(path.join(dir, 'held.json'), 'utf8'),
    /floor-judge:1/);
});

// no app record and no job folder holds it, so what stands in for a
// clock is the next run going on from the talk as it was filed
test('a floor-guide talk held by silence is resumed by a re-run', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-'));
  const held = silent('floor-guide');
  fs.writeFileSync(path.join(dir, FLOOR_TALKS_FILE), JSON.stringify([held]));
  const [ask] = held.turns;
  const again = { ...held, turns: [{ ...ask, at: '2026-12-26T09:00:00Z' }] };
  const resumed = floorResumed(floorFiledTalks(dir).get(held.id), again);
  // the first asking keeps its time and the silence stays on the talk
  assert.deepEqual(resumed.turns, held.turns);
});
