// A picture talk ruled and not yet confirmed by both neither signs the step
// nor remakes it, whatever the next review says.
import { lifting } from './lib/had-testkit.mjs';
import { FOUND } from './lib/refused-testkit.mjs';
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { judgeStep } from './lib/picture-judge.mjs';
import { reviewTalk } from './lib/picture-talk.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { doorSeats } from './lib/talk-seats.mjs';
import { withBasis } from './lib/judge-basis-testkit.mjs';

const STEP = 'website-visuals';
const MODEL = 'claude-opus-5-6';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

function world(t, verdict) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-pic-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'docs'));
  const png = path.join(dir, 'a.png');
  fs.writeFileSync(png, 'one');
  const file = path.join(dir, 'order.json');
  const made = { artifact: STEP, role: 'generation-specialist',
    kind: 'make', files: [png], orderFileVersion: 1 };
  fs.writeFileSync(file, JSON.stringify(withBasis(dir, {
    client: 'c', orderVersion: 1,
    jobNumber: 'J-1', signed: ['website-concept'], records: [made] })));
  const hold = path.join(dir, 'hold.json');
  fs.writeFileSync(hold, '{"held":false,"needs":[]}');
  process.env.MF_JUDGING_HOLD_FILE = hold;
  delete process.env.MF_JUDGED_RUNS_FILE;
  const w = { file, made, signed: [], makes: 0 };
  const answer = (task) => {
    // the two seats of a "stands": flat light is taste
    const lift = lifting(task, 'light');
    if (lift) return lift;
    if (/^Version: \w+$/m.test(task)) {
      return `VERDICT: ${verdict}\n- The light is flat.\n${FOUND}\n${
        /^Version: \w+$/m.exec(task)[0]}`;
    }
    if (task.includes('"confirmed"')) {
      return JSON.stringify({ confirmed: w.yes === true,
        settled: w.yes === true, words: 'I have it.' });
    }
    if (task.includes('"stands"')) {
      return JSON.stringify({ stands: w.stands !== false, words: 'Ruled.' });
    }
    return '{"settled":false,"words":"The light is flat."}';
  };
  w.deps = { jobsRoot: dir, loopCfg: { reviewHold: { held: false } },
    ask: async ({ task }) => ({ model: MODEL, costUsd: 0,
      units: { tokensIn: 1, tokensOut: 1 }, text: answer(task) }),
    makeAsk: async () => { w.makes += 1; return {}; } };
  w.flow = { main: async (a) => { w.signed.push(a); } };
  return w;
}

/** Three refused versions: the director rules, the maker does not confirm. */
async function ruled(w, ends = 'answered') {
  const ctx = { file: w.file, step: STEP, made: w.made, flow: w.flow,
    jobNumber: 'J-1', deps: w.deps };
  for (const version of ['a', 'b', 'c', 'd']) {
    await reviewTalk(ctx, { version, ok: false,
      points: ['The light is flat.'] });
  }
  const [talk] = read(w.file).talks;
  assert.equal(talk.state, ends, JSON.stringify(talk));
  assert.ok(talk.ruler);
}

for (const verdict of ['approved', 'changes-asked']) {
  test(`ruled, not confirmed, then ${verdict}: nothing is signed or made`,
    async (t) => {
      const w = world(t, verdict);
      await ruled(w);
      const records = read(w.file).records.length;
      for (let run = 0; run < 2; run += 1) {
        const r = await judgeStep({ file: w.file, step: STEP, flow: w.flow,
          jobNumber: 'J-1', deps: w.deps });
        assert.equal(r.ok, false, JSON.stringify(r));
        assert.match(r.message, /not confirmed/);
      }
      assert.deepEqual(w.signed, []);
      assert.equal(read(w.file).records.length, records);
      assert.equal(read(w.file).talks.length, 1);
    });
}

test('held with one row; released and confirmed, it is signed', async (t) => {
  const w = world(t, 'approved');
  await ruled(w);
  const run = () => judgeStep({ file: w.file, step: STEP, flow: w.flow,
    jobNumber: 'J-1', deps: w.deps });
  const rows = () => (read(w.file).approvals ?? [])
    .filter((x) => x.kind === 'held');
  await run();
  await run();
  assert.equal(rows().length, 1);
  w.yes = true;
  await releaseRow(w.file, 'J-1', { matter: rows()[0].matter,
    words: 'Ask again.', by: 'account-manager' }, doorSeats(w.deps.ask));
  const r = await run();
  assert.equal(read(w.file).talks[0].state, 'confirmed', JSON.stringify(r));
  assert.equal(w.signed.length, 1);
  assert.deepEqual(rows(), []);
  assert.equal(w.makes, 0);
});

/** Ruled against and confirmed by both, with no maker connected. */
test('ruled against with nothing new: held with one row, back on release',
  async (t) => {
    const w = world(t, 'approved');
    w.stands = false;
    w.yes = true;
    w.flow = { main: async (args) => {
      const order = read(w.file);
      const rec = read(args[2]);
      if (rec.kind === 'sign-off') {
        w.signed.push(args);
        order.signed.push(rec.artifact);
      } else order.records.push(rec);
      return fs.writeFileSync(w.file, JSON.stringify(order));
    } };
    await ruled(w, 'confirmed');
    const run = () => judgeStep({ file: w.file, step: STEP, flow: w.flow,
      jobNumber: 'J-1', deps: w.deps });
    const rows = () => (read(w.file).approvals ?? [])
      .filter((x) => x.kind === 'held');
    for (let n = 0; n < 3; n += 1) assert.equal((await run()).ok, false);
    assert.equal(rows().length, 1, 'held with no row: nobody is told');
    assert.deepEqual(w.signed, []);
    // the maker is connected and the row released: one new picture
    w.deps.make = async () => {
      w.makes += 1;
      const png = path.join(path.dirname(w.file), 'b.png');
      fs.writeFileSync(png, 'two');
      return { records: [{ ...w.made, files: [png] }] };
    };
    await releaseRow(w.file, 'J-1', { matter: rows()[0].matter,
      words: 'Make it anew.', by: 'account-manager' },
    doorSeats(w.deps.ask));
    await run();
    const done = await run();
    assert.equal(done.ok, true, JSON.stringify(done));
    assert.deepEqual(rows(), []);
    assert.equal(w.makes, 1);
  });
