// A picture talk ruled and not yet confirmed by both neither signs the step
// nor remakes it, whatever the next review says.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { judgeStep } from './lib/picture-judge.mjs';
import { reviewTalk } from './lib/picture-talk.mjs';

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
  fs.writeFileSync(file, JSON.stringify({ client: 'c', orderVersion: 1,
    jobNumber: 'J-1', signed: ['website-concept'], records: [made] }));
  const hold = path.join(dir, 'hold.json');
  fs.writeFileSync(hold, '{"held":false,"needs":[]}');
  process.env.MF_JUDGING_HOLD_FILE = hold;
  delete process.env.MF_JUDGED_RUNS_FILE;
  const w = { file, made, signed: [], makes: 0 };
  const answer = (task) => {
    if (/^Version: \w+$/m.test(task)) {
      return `VERDICT: ${verdict}\n- The light is flat.\n${
        /^Version: \w+$/m.exec(task)[0]}`;
    }
    if (task.includes('"stands"')) {
      return '{"stands":true,"words":"It stands."}';
    }
    if (task.includes('"confirmed"')) {
      return `{"confirmed":${w.yes === true},"words":"I have it."}`;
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
async function ruled(w) {
  const ctx = { file: w.file, step: STEP, made: w.made, flow: w.flow,
    jobNumber: 'J-1', deps: w.deps };
  for (const version of ['a', 'b', 'c', 'd']) {
    await reviewTalk(ctx, { version, ok: false,
      points: ['The light is flat.'] });
  }
  const [talk] = read(w.file).talks;
  assert.equal(talk.state, 'answered', JSON.stringify(talk));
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

test('both confirm on a later run: the step is signed', async (t) => {
  const w = world(t, 'approved');
  await ruled(w);
  w.yes = true;
  await judgeStep({ file: w.file, step: STEP, flow: w.flow,
    jobNumber: 'J-1', deps: w.deps });
  assert.equal(read(w.file).talks[0].state, 'confirmed');
  assert.equal(w.signed.length, 1);
});
