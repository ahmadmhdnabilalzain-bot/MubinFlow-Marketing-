// A picture ruled against with both paid makes spent: each release buys ONE
// more, with the ruler's words in its prompt, read by the director as a new
// picture. The same release read again, or by two runs at once, buys once.
import './lib/open-hold-for-tests.mjs';
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judgeStep } from './lib/picture-judge.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { doorSeats } from './lib/talk-seats.mjs';
import { doneProblems } from './lib/step-loop.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { FOUND } from './lib/refused-testkit.mjs';
import { withBasis } from './lib/judge-basis-testkit.mjs';

const STEP = 'website-visuals';
const RULING = 'Change the light to warm evening sun.';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const flow = { main: async ([, file, recFile]) => {
  const order = read(file);
  const rec = read(recFile);
  const bad = doneProblems(rec);
  if (bad.length) return void console.log(`REFUSED ${bad.join('; ')}`);
  if (rec.kind === 'make') order.records.push(rec);
  else order.signed.push(rec.artifact);
  fs.writeFileSync(file, JSON.stringify(order));
} };

/** `never`: the director passes no picture. */
function world({ never = false } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pic-rel-'));
  const png = (name) => {
    const f = path.join(dir, `p${w.made.length}-${name}.png`);
    fs.writeFileSync(f, name);
    return f;
  };
  const w = { dir, made: [], file: path.join(dir, 'order.json') };
  const made = { artifact: STEP, role: 'generation-specialist',
    kind: 'make', round: 1, files: [png('first')], findings: 0, points: [],
    returns: 0, decidedBy: null, done: true, talks: [],
    orderFileVersion: 1 };
  fs.mkdirSync(path.join(dir, 'docs'));
  fs.writeFileSync(w.file, JSON.stringify(withBasis(dir, {
    client: 'c', orderVersion: 1,
    jobNumber: 'J-1', records: [made], signed: ['website-concept'] })));
  const ask = async ({ task, model, files = [] }) => {
    let text = had('I have it.');
    if (task.startsWith('Judge the ')) {
      const version = /^Version: (\w+)$/m.exec(task)[1];
      // the honest director: a yes only to the picture that was changed
      const changed = !never && files.some((f) => String(f.bytes)
        .includes('warm'));
      text = `VERDICT: ${changed ? 'approved' : 'changes-asked'}`
        + `\nVersion: ${version}\n- the light is flat\n${FOUND}`;
    } else if (task.startsWith('Rule on this talk')) {
      text = ruled(RULING, false);
    } else if (task.startsWith('The manager ruled that the picture')) {
      text = 'I will.';
    }
    return { text, model, costUsd: 0, units: { tokensIn: 0, tokensOut: 0 } };
  };
  const make = async (a) => {
    const points = JSON.stringify(a.remake?.points ?? []);
    w.made.push(points);
    const name = !never && points.includes(RULING) ? 'warm'
      : `flat ${w.made.length}`;
    return { ok: true, records: [{ ...made, files: [png(name)] }] };
  };
  w.deps = { ask, make, jobsRoot: dir,
    loopCfg: { reviewHold: { held: false } } };
  w.run = async (n = 4) => {
    for (let i = 0; i < n && !read(w.file).signed.includes(STEP); i += 1) {
      await judgeStep({ file: w.file, step: STEP, flow, jobNumber: 'J-1',
        deps: w.deps });
    }
    return read(w.file);
  };
  w.rows = () => (read(w.file).approvals ?? []).filter((r) => r.kind
    === 'held');
  w.release = (matter) => releaseRow(w.file, 'J-1', { matter,
    words: w.words ?? 'Make it again as ruled.', by: 'account-manager' },
  doorSeats(ask));
  return w;
}

for (const [row, pick] of [['the talk\'s row', (r) => !/refused$/.test(r)],
  ['the refused picture\'s row', (r) => /picture-refused$/.test(r)]]) {
  test(`release of ${row}: one new make with the words, signed`,
    async () => {
      const w = world();
      await w.run(6);
      assert.equal(w.made.length, 1, 'two paid makes: one and one remake');
      const matter = w.rows().map((r) => r.matter).find(pick);
      assert.ok(matter, JSON.stringify(w.rows().map((r) => r.matter)));
      await w.release(matter);
      const order = await w.run();
      assert.equal(w.made.length, 2, 'one release, one make');
      assert.ok(w.made.at(-1).includes(RULING), 'the manager\'s words');
      assert.ok(order.signed.includes(STEP), JSON.stringify(w.rows()));
      assert.deepEqual(w.rows(), []);
      await w.run();
      assert.equal(w.made.length, 2);
    });
}

test('a release read by two runs at once buys one make', async () => {
  const w = world();
  await w.run(6);
  await w.release(w.rows()[0].matter);
  await Promise.all([w.run(1), w.run(1)]);
  await w.run();
  assert.equal(w.made.length, 2);
});

test('nothing is bought without a release', async () => {
  const w = world();
  await w.run(12);
  assert.equal(w.made.length, 1);
});

test('four releases buy four makes, over the talks they open', async () => {
  const w = world({ never: true });
  await w.run(8);
  for (let n = 1; n <= 4; n += 1) {
    await w.release(w.rows()[0].matter);
    await w.run(8);
    assert.equal(w.made.length, 1 + n, `release ${n}`);
    // read again with nothing new: the same release
    await w.run(3);
    assert.equal(w.made.length, 1 + n);
  }
});

test('two runs at once after each release leave no row on a settled talk',
  async () => {
    const w = world({ never: true });
    await w.run(8);
    for (let n = 1; n <= 4; n += 1) {
      await w.release(w.rows()[0].matter);
      await Promise.all([w.run(8), w.run(8)]);
      assert.equal(w.made.length, 1 + n, `release ${n}`);
      const settled = (read(w.file).talks ?? []).filter((t) =>
        t.state === 'confirmed' && t.acted).map((t) => t.id);
      const stale = w.rows().map((r) => r.matter)
        .filter((m) => settled.includes(m));
      assert.deepEqual(stale, [], `release ${n}: ${JSON.stringify(
        w.rows().map((r) => r.matter))}`);
    }
  });

/** Held rows left for a talk both confirmed and acted: nothing waits. */
const stale = (w) => w.rows().filter((r) => read(w.file).talks.some((t) =>
  t.id === r.matter && t.state === 'confirmed' && t.acted))
  .map((r) => r.matter);

test('two runs at once after each release leave no row for a settled talk, '
  + '20 rounds', async () => {
  const bad = [];
  for (let world_ = 0; world_ < 5; world_ += 1) {
    const w = world({ never: true });
    await w.run(8);
    for (let n = 1; n <= 4; n += 1) {
      await w.release(w.rows()[0].matter);
      await Promise.all([w.run(8), w.run(8)]);
      await w.run(4);
      // and no row says one thing twice
      const twice = w.rows().filter((r) => r.why.split('ruled and not acted')
        .length > 2);
      if (w.made.length !== 1 + n || stale(w).length || twice.length) {
        bad.push(`${world_}.${n} made ${w.made.length} ${stale(w)}`);
      }
    }
    // two releases before the make: it is told the words of both
    w.words = 'FIRST-W';
    await w.release(w.rows()[0].matter);
    w.words = 'SECOND-W';
    await w.release(w.rows()[0].matter);
    const before = w.made.length;
    await w.run(8);
    const told = w.made.slice(before).join();
    if (w.made.length !== before + 1 || !told.includes('FIRST-W')
      || !told.includes('SECOND-W')) bad.push(`${world_} words: ${told}`);
  }
  assert.deepEqual(bad, []);
});
