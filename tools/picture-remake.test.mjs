// "changes-asked" never strands an order (LEDGER 4kf, 4kp): one remake of
// what the points name, judged again, then the other picture models in
// turn, then the step made without the picture. The review and the
// pictures here are stand-ins; the flow's gates are the real ones.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  afterChanges, pointsOf, remakeRefs, remakeTask, roundOf,
} from './lib/picture-remake.mjs';
import { composedSign } from './lib/picture-composed.mjs';
import { takePictureAsks } from './lib/picture-again.mjs';
import { signRecord, signStep } from './lib/picture-judge.mjs';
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
    review: REVIEW, flow: gated, deps, sign: (m) => signStep(
      { file, step: STEP, flow: gated }, m,
      { model: m.model, reviewFile: m.files[0] }) });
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

test('refused every time, the order goes on without the picture',
  async () => {
    const { dir, file, first } = scratch();
    const models = [];
    const make = async (ctx) => {
      if (ctx.model) models.push(ctx.model);
      if (ctx.model) assert.deepEqual(ctx.remake.previous, []);
      assert.equal(ctx.remake.points.length, 2);
      const n = models.length;
      return { records: [{ ...first, ...made(dir, 1, `n${n}.png`) }] };
    };
    let r;
    for (let pass = 0; pass < 4; pass += 1) {
      r = await refusedPass(file, { make });
    }
    assert.deepEqual(models, ['muse_image_2', 'flux_3_1']);
    assert.deepEqual(r, { ok: true, composed: true });
    const o = JSON.parse(fs.readFileSync(file));
    assert.ok(o.signed.includes(STEP));
    assert.equal(o.records.at(-1).composed, true);
    assert.ok(o.records.at(-1).files.every((f) => f.endsWith('.md')),
      'the build takes no refused picture');
    assert.equal(stateOf(o).step, 'website-design');
    assert.match(fs.readFileSync(path.join(dir, 'docs',
      `${STEP}-composed.md`), 'utf8'), /p1\.png[\s\S]*the sky is flat/);
  });

test('asking for another picture reopens the part, once', async () => {
  const { dir, file, first } = scratch();
  const make = async () => ({ records: [{ ...first,
    ...made(dir, 1, 'no.png') }] });
  for (let pass = 0; pass < 4; pass += 1) await refusedPass(file, { make });
  const at = () => stateOf(JSON.parse(fs.readFileSync(file))).step;
  assert.equal(at(), 'website-design');
  assert.equal(takePictureAsks(file, [{ round: 1, request: 'Bigger type' }]),
    false);
  const asks = [{ round: 2, request: 'Please try another picture' }];
  assert.equal(takePictureAsks(file, asks), true);
  const o = JSON.parse(fs.readFileSync(file));
  assert.equal(at(), STEP);
  assert.ok(!o.signed.includes(STEP));
  assert.deepEqual(o.modelsTried, {});
  assert.ok(o.superseded.some((r) => r.composed));
  assert.equal(takePictureAsks(file, asks), false);
});

test('a model that is not joined or fails is passed over, once', async () => {
  const { dir, file, first } = scratch();
  let paid = 0;
  const make = async (ctx) => {
    paid += 1;
    if (ctx.model === 'flux_3_1') return { ok: false, code: 'not-connected' };
    if (ctx.model) throw new Error('down');
    return { records: [{ ...first, ...made(dir, 1, 'again.png') }] };
  };
  await refusedPass(file, { make });
  const r = await refusedPass(file, { make });
  assert.equal(r.composed, true);
  assert.equal(paid, 3);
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

test('a remake that fails or is not connected is paid once, then the '
  + 'other ways', async () => {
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
    assert.equal(paid, 3, 'the remake once, each other model once');
    assert.equal(r.composed, true);
  }
});

test('with no maker at all the step is composed at once', async () => {
  const { file } = scratch();
  assert.equal((await refusedPass(file, {})).composed, true);
});

test('a sign-off says which design it signs', () => {
  const { file, first } = scratch();
  const o = JSON.parse(fs.readFileSync(file));
  const rec = signRecord(o, first, { model: 'claude-opus-5-6',
    reviewFile: '/nowhere' });
  assert.equal(rec.design, 'i3');
});

test('only a composition with no picture is signed without a review', () => {
  const { file, first } = scratch();
  const o = JSON.parse(fs.readFileSync(file));
  const sign = (made) => {
    const rec = { ...signRecord({ ...o, records: [made] }, made,
      { model: 'composed', reviewFile: made.files[0] }) };
    return composedSign({ ...o, records: [made] }, rec);
  };
  const note = `docs/${STEP}-composed.md`;
  assert.equal(sign({ ...first, composed: true, files: [note] }), true);
  assert.equal(sign({ ...first, composed: true }), false);
  assert.equal(sign({ ...first, files: [note] }), false);
});

test('5dg: the picture step\'s second read ends on a confirmed talk',
  async () => {
    const { dir, file, first } = scratch();
    const asked = [];
    const talkAsk = async (i) => {
      asked.push(`${i.kind}:${i.seat}`);
      return i.kind === 'confirm' ? { settled: true,
        words: 'I take the step without the picture.' }
        : { words: `My ${i.kind}.` };
    };
    const secondRead = async () => ({ road: 'another-road',
      words: 'Show the room, not the sky.' });
    let n = 0;
    const make = async () => ({ records: [{ ...first,
      ...made(dir, 1, `s${n += 1}.png`) }] });
    let r;
    for (let pass = 0; pass < 4; pass += 1) {
      r = await refusedPass(file, { make, secondRead, talkAsk });
    }
    assert.deepEqual(r, { ok: true, composed: true });
    const talk = JSON.parse(fs.readFileSync(file)).talks
      .find((t) => t.id.startsWith(`second-read:${STEP}:`));
    assert.equal(talk.asker, 'creative-director');
    assert.equal(talk.to, 'generation-specialist');
    assert.equal(talk.state, 'confirmed');
    assert.match(talk.question, /Show the room/);
    assert.ok(asked.includes('confirm:creative-director')
      || asked.includes('have:creative-director'), asked.join());
  });

test('the director\'s no is filed as the review says it, whole', async () => {
  const { dir, file, first } = scratch();
  const talkAsk = async (i) => (i.kind === 'confirm' ? { settled: true,
    words: 'I take it.' } : { words: `My ${i.kind}.` });
  const secondRead = async () => ({ road: 'another-road',
    words: 'Show the room, not the sky.' });
  let n = 0;
  const make = async () => ({ records: [{ ...first,
    ...made(dir, 1, `s${n += 1}.png`) }] });
  for (let pass = 0; pass < 4; pass += 1) {
    await refusedPass(file, { make, secondRead, talkAsk });
  }
  const talk = JSON.parse(fs.readFileSync(file)).talks
    .find((t) => t.id.startsWith(`second-read:${STEP}:`));
  const no = talk.turns.filter((t) => t.by === 'creative-director'
    && t.text.includes('the sky is flat'));
  assert.ok(no.length, JSON.stringify(talk.turns));
  assert.ok(no.every((t) => t.text.startsWith('VERDICT: changes-asked')),
    JSON.stringify(no));
});

test('5dg: with no seat to end its talk the second read is not bought',
  async () => {
    const { dir, file, first } = scratch();
    let reads = 0;
    let n = 0;
    const make = async () => ({ records: [{ ...first,
      ...made(dir, 1, `s${n += 1}.png`) }] });
    const secondRead = async () => (reads += 1, { road: 'another-road',
      words: 'Show the room, not the sky.' });
    await assert.rejects(async () => {
      for (let pass = 0; pass < 4; pass += 1) {
        await refusedPass(file, { make, secondRead });
      }
    }, /no seat to end its talk/);
    assert.equal(reads, 0, 'the fresh read was paid for');
    const order = JSON.parse(fs.readFileSync(file));
    assert.ok(!(order.talks ?? []).some((t) => t.state === 'confirmed'));
    assert.ok(!(order.approvals ?? []).some((a) => a.kind === 'second-read'));
  });
