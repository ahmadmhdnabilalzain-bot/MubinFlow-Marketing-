// The sector comparison as the order's step (LEDGER 5af): blind, the
// same number of frames, a site weaker than every reference goes back
// with each reason to its seat, and nothing weak or uncompared is
// approved. Scripted seats; the judging hold stands.
import './lib/open-hold-for-tests.mjs';
import { STAND_IN } from './lib/sector-bar-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { barCompareStep, BAR_REPAIRS } from './lib/sector-bar-step.mjs';
import { barCompareProblems, blindSet, readRanking, verdictOf }
  from './lib/sector-bar-compare.mjs';
import { referenceFrames, slugOf } from './lib/sector-bar-frames.mjs';
import { config } from './lib/gen-loop-testkit.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
};

/** Frames of `names` under <root>/<row>/<name>/, `n` for each size. */
function frames(names, n = 4) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'frames-'));
  for (const name of names) {
    for (const device of ['desktop', 'phone']) {
      for (let i = 1; i <= n; i += 1) {
        put(path.join(root, 'tech-ai-saas', slugOf(name),
          `${device}-${i}.png`), `${name} ${device} ${i}`);
      }
    }
  }
  return root;
}
const NAMES = ['Oryzo AI', 'Kriss.ai', 'Navigate', 'Terminal Industries'];
const FRAMES = frames(NAMES);

function world(over = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-step-'));
  put(path.join(dir, 'build', 'index.html'), '<!doctype html><p>1</p>');
  const file = put(path.join(dir, 'order.json'), JSON.stringify({
    orderId: 'o-1', client: 'demo', sector: 'software', records: [
      { artifact: 'website-build', buildDir: 'build', finished: 'a' }],
    ...over }));
  const shot = (d) => Array.from({ length: 6 }, (_, i) =>
    put(path.join(dir, 'shots', `${d}-${i + 1}.png`), `ours ${d} ${i}`));
  const shoot = async () => ({ desktop: shot('desktop'),
    phone: shot('phone') });
  return { dir, file, shoot };
}

/** A judge that puts ours at `place` from the weakest (0 is weakest). */
const judge = (place, asked = []) => async (q) => {
  asked.push(q);
  const label = q.files.find((f) => f.bytes.toString().startsWith('ours'))
    .name.split('-')[1];
  const all = [...new Set(q.files.map((f) => f.name.split('-')[1]))];
  const order = all.filter((l) => l !== label);
  order.splice(place, 0, label);
  const why = Object.fromEntries(order.slice(0, -1).map((l) => [l, [
    { aspect: 'motion', why: 'nothing moves with the scroll at all' },
    { aspect: 'design', why: 'the type is small and flat on the phone' }]]));
  return { model: 'claude-opus-5-6', costUsd: 0,
    text: JSON.stringify({ weakestFirst: order, why }) };
};

const deps = (w, ask, extra = {}) => ({ ask, shoot: w.shoot,
  frames: (row, refs) => referenceFrames(row, refs, FRAMES),
  jobsRoot: w.dir, loop: config(false), ...extra });
const step = (w, ask, extra, maker) => barCompareStep({ file: w.file,
  jobNumber: 'J1', maker, flow: undefined, deps: deps(w, ask, extra) });

test('blind: letters only, no names, the same frames for every site',
  async () => {
    const w = world();
    const asked = [];
    assert.deepEqual(await step(w, judge(2, asked)), { ok: true });
    const [q] = asked;
    const sent = `${q.task} ${q.files.map((f) => f.name).join(' ')}`;
    for (const n of NAMES) assert.doesNotMatch(sent, new RegExp(n, 'i'));
    assert.equal(q.files.length, 5 * 4 * 2);
    assert.equal(read(w.file).barCompare[0].frames, 4);
    assert.equal(read(w.file).barCompare[0].place, 3);
    assert.equal((await step(w, judge(2))).note, 'bar-compare: not due');
  });

test('weaker than all goes back, each reason to its seat', async () => {
  const w = world();
  const r = await step(w, judge(0));
  assert.equal(r.ok, false);
  assert.match(r.message, /film-producer: nothing moves/);
  assert.match(r.message, /web-developer: the type is small/);
  const order = read(w.file);
  assert.deepEqual(order.barReturns.map((x) => x.seat),
    ['film-producer', 'web-developer']);
  assert.match(barCompareProblems(order, 1, w.file).join(), /weaker than/);
  assert.match(barCompareProblems({ ...order, barCompare: [] }, 1,
    w.file).join(), /was not compared/);
});

test('the builder is told its reasons and builds again, bounded',
  async () => {
    const w = world();
    const told = [];
    const maker = async (c) => { told.push(c.differences);
      return { ok: false, code: 'failed', message: 'no builder' }; };
    const r = await step(w, judge(0), {}, maker);
    assert.equal(r.message, 'no builder');
    assert.equal(told[0], 'the type is small and flat on the phone');
    for (let i = 0; i < BAR_REPAIRS; i += 1) await step(w, judge(0), {},
      maker);
    assert.equal(told.length, BAR_REPAIRS);
  });

test('planted: no frames, or too few references, never passes', async () => {
  const w = world();
  const asked = [];
  const none = await step(w, judge(2, asked), {
    frames: (row, refs) => referenceFrames(row, refs, frames(NAMES, 2)) });
  assert.equal(none.ok, false);
  assert.match(none.message, /at least 3 are needed/);
  assert.equal(asked.length, 0);
});

test('planted: the guides not studied, or a hold, stops it', async () => {
  const w = world({ sector: undefined });
  assert.match((await step(w, judge(2))).message, /no sector row/);
  const held = world();
  const r = await step(held, judge(2), { loop: config(true) });
  assert.match(r.message, /held by the owner/);
  assert.ok(STAND_IN);
});

test('an owner-judged order waits for the owner', async () => {
  const w = world({ ownSite: true, judgeBy: 'owner' });
  assert.match((await step(w, judge(2))).message, /owner judges/);
});

test('a ranking that skips a site or gives no reason is refused', () => {
  const labels = ['A', 'B', 'C'];
  assert.throws(() => readRanking('{"weakestFirst":["A","B"]}', labels),
    /every site once/);
  assert.throws(() => readRanking(JSON.stringify({ weakestFirst: labels,
    why: { A: [{ aspect: 'taste', why: 'does not look good' }] } }),
  labels), /known aspect/);
  assert.equal(verdictOf({ order: labels, why: {} }, 'B').weaker, false);
  assert.equal(blindSet({ desktop: [], phone: [] }, [], 's').frames, 0);
});
