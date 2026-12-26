// "changes-asked" buys one new picture of what the points name, judged
// again, and never a third (picture-spend-rule.test.mjs holds the rest).
// The review and the pictures here are stand-ins.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  makeLeft, remake, remakeRefs, remakeTask, roundOf,
} from './lib/picture-remake.mjs';
import { pointsOf } from './media-review.mjs';
import { signRecord } from './lib/picture-judge.mjs';
import { orderAtPictures } from './fixtures/picture-remake-order.mjs';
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
const run = ({ dir, file, o }, deps) => remake({ file, step: STEP,
  order: o, made: o.records.at(-1), flow: filing, deps }, pointsOf(REVIEW));

test('the points are what the review lists', () => {
  assert.deepEqual(pointsOf(REVIEW),
    ['the sky is flat', 'the mark is cropped']);
  assert.deepEqual(pointsOf('VERDICT: changes-asked\nVersion: v\nToo dim.\n'
    + '\n---\n'), ['Too dim.']);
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

test('a remake that fails or is not connected is paid once', async () => {
  for (const fail of [async () => ({ ok: false, code: 'not-connected' }),
    async () => { throw new Error('down'); }]) {
    const at = order([1]);
    let paid = 0;
    const make = () => {
      paid += 1;
      return fail();
    };
    await run(at, { make }).catch(() => {});
    const now = JSON.parse(fs.readFileSync(at.file));
    assert.equal(makeLeft(now, STEP, { make }), false);
    assert.equal((await run(at, { make })).ok, false);
    assert.equal(paid, 1);
  }
});

test('with no maker, or two pictures made, no make is left', () => {
  const one = order([1]).o;
  assert.equal(makeLeft(one, STEP, {}), false);
  assert.equal(makeLeft(one, STEP, { make: () => {} }), true);
  assert.equal(makeLeft(order([1, 2]).o, STEP, { make: () => {} }), false);
});

test('a sign-off says which design it signs', () => {
  const at = order([1]);
  const first = { ...at.o.records[0], design: 'i3', role:
    'generation-specialist', returns: 0, orderFileVersion: 1 };
  const rec = signRecord(at.o, first, { model: 'claude-opus-5-6',
    reviewFile: '/nowhere' });
  assert.equal(rec.design, 'i3');
});
