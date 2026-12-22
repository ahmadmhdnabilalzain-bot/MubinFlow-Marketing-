// "changes-asked" never strands an order (LEDGER 4kf, 4kp): one remake of
// what the points name, judged again, then held and made afresh once.
// The review and the picture here are stand-ins.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  afterChanges, pointsOf, remakeRefs, remakeTask, roundOf,
} from './lib/picture-remake.mjs';
import { orderAtPictures } from './lib/picture-remake-fixture.mjs';
import { stateOf } from './lib/website-state.mjs';

const STEP = 'website-visuals';
const REVIEW = 'VERDICT: changes-asked\nVersion: v1\n- the sky is flat\n'
  + '- the mark is cropped\n\n---\n\nModel: m\nVersion: v1\n';
const made = (dir, round, name) => {
  const png = path.join(dir, name);
  fs.writeFileSync(png, name);
  return { artifact: STEP, kind: 'make', round, files: [png] };
};
function order(rounds) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'remake-'));
  const o = { client: 'c', signed: [], records: rounds.map((n) =>
    made(dir, n, `p${n}.png`)) };
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(o));
  return { dir, file, o };
}
/** A flow whose `step` files the record, as the real one does. */
const filing = { main: async ([, file, recFile]) => {
  const o = JSON.parse(fs.readFileSync(file));
  o.records.push(JSON.parse(fs.readFileSync(recFile)));
  fs.writeFileSync(file, JSON.stringify(o));
} };
const run = ({ dir, file, o }, deps) => afterChanges({ file, step: STEP,
  order: o, made: o.records.at(-1), review: REVIEW, flow: filing, deps });

test('the points are what the review lists', () => {
  assert.deepEqual(pointsOf(REVIEW),
    ['the sky is flat', 'the mark is cropped']);
  assert.deepEqual(pointsOf('VERDICT: changes-asked\nVersion: v\nToo dim.\n'
    + '\n---\n\nModel: m\n'), ['Too dim.']);
});

test('the first changes-asked remakes once, from the points', async () => {
  const at = order([1]);
  let got;
  const make = async (ctx) => {
    got = ctx.remake;
    return { records: [made(at.dir, 1, 'new.png')] };
  };
  const r = await run(at, { make });
  assert.equal(r.ok, false);
  assert.equal(r.team, undefined);
  assert.match(r.message, /remade once/);
  assert.equal(got.points.length, 2);
  assert.deepEqual(got.previous, at.o.records[0].files);
  const after = JSON.parse(fs.readFileSync(at.file));
  assert.equal(roundOf(after, STEP), 2);
  assert.deepEqual([after.records[1].round, after.records[1].returns],
    [2, 1]);
});

test('still not right after the remake is held, not remade again', async () => {
  const at = order([1, 2]);
  const make = async () => { throw new Error('never a third picture'); };
  const r = await run(at, { make });
  assert.deepEqual(r.team.pictures, ['p1.png', 'p2.png']);
  assert.equal(r.team.points.length, 2);
  const note = fs.readFileSync(path.join(at.dir, 'docs',
    `${STEP}-held.md`), 'utf8');
  assert.match(note, /p1\.png[\s\S]*p2\.png[\s\S]*the sky is flat/);
});

test('a day later one fresh picture is made, and never another', async () => {
  const at = order([1, 2]);
  let made3 = 0;
  const make = async (ctx) => {
    made3 += 1;
    assert.equal(ctx.remake, undefined);
    return { records: [made(at.dir, 1, `fresh${made3}.png`)] };
  };
  let now = Date.parse('2026-12-07T04:00:00Z');
  const deps = { make, now: () => now };
  const first = await run(at, deps);
  assert.equal(first.team.final, false);
  now += 23 * 3_600_000;
  await run(at, deps);
  assert.equal(made3, 0);
  now += 2 * 3_600_000;
  assert.match((await run(at, deps)).message, /made afresh/);
  assert.equal(made3, 1);
  assert.equal(roundOf(JSON.parse(fs.readFileSync(at.file)), STEP), 3);
  const last = await run(at, deps);
  now += 72 * 3_600_000;
  await run(at, deps);
  assert.equal(last.team.final, true);
  assert.equal(made3, 1);
});

test('a remade step waits for its judge again, as round 2', () => {
  const { dir } = order([1]);
  const state = (n) => stateOf(orderAtPictures(dir, n.map(() =>
    ({ artifact: STEP, kind: 'make' }))));
  assert.equal(state([1]).step, 'ready-to-judge');
  assert.equal(state([1]).round, 1);
  assert.equal(state([1, 2]).round, 2);
});

test('the maker is told to change only what the points name', () => {
  const t = remakeTask({ points: ['the sky is flat'] });
  assert.match(t, /change only/i);
  assert.match(t, /- the sky is flat/);
  assert.equal(remakeTask(undefined), '');
  const { dir } = order([1]);
  const refs = remakeRefs({ previous: [path.join(dir, 'p1.png')] });
  assert.equal(refs[0].bytes.toString(), 'p1.png');
});

test('a remake that fails or is not connected is paid once, then held',
  async () => {
    for (const fail of [async () => ({ ok: false, code: 'not-connected' }),
      async () => { throw new Error('down'); }]) {
      const at = order([1]);
      let paid = 0;
      const make = () => {
        paid += 1;
        return fail();
      };
      await run(at, { make }).catch(() => {});
      const o = JSON.parse(fs.readFileSync(at.file));
      const r = await run({ ...at, o }, { make });
      assert.equal(paid, 1);
      assert.equal(r.team.points.length, 2);
    }
  });
