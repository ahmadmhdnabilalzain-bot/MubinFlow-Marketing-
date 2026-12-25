// "changes-asked" (LEDGER 4kf, 4kp, 5cv): one remake of what the points
// name, judged again; refused a second time, no other maker is tried and
// the piece goes to the lead. The review and the pictures here are
// stand-ins; the flow's gates are the real ones.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  afterChanges, pointsOf, remakeRefs, remakeTask, roundOf,
} from './lib/picture-remake.mjs';
import { signRecord } from './lib/picture-judge.mjs';
import { filed, needsOf, refusals } from './visual-flow.mjs';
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

/** The real gates. This thin order lacks a business read and a brief,
 * which refuse every record; what a sign-off itself meets refuses here. */
const OWN = /judgement|it builds|approval|review/;
const gated = { main: async ([, file, recFile]) => {
  const o = JSON.parse(fs.readFileSync(file));
  const rec = JSON.parse(fs.readFileSync(recFile));
  const { needs, producer, row } = needsOf(rec.artifact, o);
  const bad = refusals(o, rec, undefined, needs, producer, row)
    .filter((r) => OWN.test(r));
  if (bad.length) return void bad.forEach((b) =>
    console.log(`REFUSED ${b}`));
  fs.writeFileSync(file, JSON.stringify(filed(o, rec)));
} };
/** The judge's pass with a director who refuses every picture. */
async function refusedPass(file, deps) {
  const o = JSON.parse(fs.readFileSync(file));
  const last = o.records.findLast((r) => r.artifact === STEP);
  return afterChanges({ file, step: STEP, order: o, made: last,
    review: REVIEW, flow: gated, deps });
}
function scratch() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'never-held-'));
  const first = { ...made(dir, 1, 'p1.png'), role: 'generation-specialist',
    design: 'i3', findings: 0, points: [], returns: 0, decidedBy: null,
    done: true, orderFileVersion: 1 };
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(orderAtPictures(dir, [first])));
  return { dir, file, first };
}

test('refused twice, the piece goes to the lead: never another maker',
  async () => {
    const { file, first, dir } = scratch();
    const asked = [];
    const make = async (ctx) => {
      asked.push(ctx.model);
      return { records: [{ ...first, ...made(dir, 1, 'n.png') }] };
    };
    let r;
    for (let pass = 0; pass < 4; pass += 1) {
      r = await refusedPass(file, { make });
    }
    assert.deepEqual(asked, [undefined], 'one remake, no named model');
    assert.equal(r.ok, false);
    assert.match(r.message, /goes to the lead/);
    const o = JSON.parse(fs.readFileSync(file));
    assert.deepEqual(o.toLead.map((x) => x.step), [STEP]);
    assert.equal(o.toLead.length, 1);
    assert.ok(!o.signed.includes(STEP));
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
    const { file } = scratch();
    let paid = 0;
    const make = () => {
      paid += 1;
      return fail();
    };
    await refusedPass(file, { make }).catch(() => {});
    const r = await refusedPass(file, { make });
    assert.equal(paid, 1);
    assert.match(r.message, /goes to the lead/);
  }
});

test('with no maker at all the piece goes to the lead', async () => {
  const { file } = scratch();
  assert.match((await refusedPass(file, {})).message, /goes to the lead/);
});

test('a sign-off says which design it signs', () => {
  const { file, first } = scratch();
  const o = JSON.parse(fs.readFileSync(file));
  const rec = signRecord(o, first, { model: 'claude-opus-5-6',
    reviewFile: '/nowhere' });
  assert.equal(rec.design, 'i3');
});
