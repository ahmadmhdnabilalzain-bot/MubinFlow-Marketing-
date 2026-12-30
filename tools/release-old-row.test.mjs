// A release belongs to its row and round: a press on a row that has been
// answered buys nothing and names the open one; the open row buys one.
import { lifting } from './lib/had-testkit.mjs';
import { FOUND } from './lib/refused-testkit.mjs';
import './lib/ts-load.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { judgeStep } from './lib/picture-judge.mjs';
import { withBasis } from './lib/judge-basis-testkit.mjs';

const STEP = 'website-visuals';
const MODEL = 'claude-opus-5-6';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** `seat`: the director's `verdict` and `taste`, the manager's `stands`. */
function world(t, seat) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spend-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'docs'));
  const png = (name) => {
    const at = path.join(dir, `${name}.png`);
    fs.writeFileSync(at, name);
    return at;
  };
  const file = path.join(dir, 'order.json');
  const made = { artifact: STEP, role: 'generation-specialist',
    kind: 'make', files: [png('one')], orderFileVersion: 1 };
  fs.writeFileSync(file, JSON.stringify(withBasis(dir, {
    client: 'c', orderVersion: 1,
    jobNumber: 'J-1', signed: ['website-concept'], records: [made] })));
  const hold = path.join(dir, 'hold.json');
  fs.writeFileSync(hold, '{"held":false,"needs":[]}');
  process.env.MF_JUDGING_HOLD_FILE = hold;
  delete process.env.MF_JUDGED_RUNS_FILE;
  const w = { file, makes: 0 };
  const answer = (task) => {
    // the two seats of a "stands": flat light is taste
    const lift = lifting(task, 'light');
    if (lift) return lift;
    // the judging task itself: a talk's task may quote the review whole
    const version = task.startsWith('Judge ')
      ? /^Version: \w+$/m.exec(task)[0] : undefined;
    if (version) {
      // a returned picture lists its finding; unlisted, the reviewer is
      // asked again and nothing is bought meanwhile
      const verdict = seat.verdict();
      const found = verdict === 'approved' ? '' : `${seat.taste
        ? 'Findings: {"findings":[{"finding":"The light is flat.",'
          + '"kind":"light"}]}' : FOUND}\n`;
      // a returned picture says whether its no is of taste (the task asks)
      const kind = verdict === 'approved' ? ''
        : `\n{"taste":${seat.taste}}`;
      return `${found}VERDICT: ${verdict}\n- The light is flat.\n${
        version}${kind}`;
    }
    if (task.includes('"confirmed"')) {
      return '{"confirmed":true,"words":"I have it."}';
    }
    if (task.includes('"stands"')) {
      return JSON.stringify({ stands: seat.stands, words: 'Ruled.' });
    }
    return '{"settled":false,"words":"The light is flat."}';
  };
  w.deps = { jobsRoot: dir, loopCfg: { reviewHold: { held: false } },
    ask: async ({ task }) => ({ model: MODEL, costUsd: 0,
      units: { tokensIn: 1, tokensOut: 1 }, text: answer(task) }),
    make: async () => {
      w.makes += 1;
      return { records: [{ ...made, files: [png(`new${w.makes}`)] }] };
    } };
  w.flow = { main: async (args) => {
    const order = read(file);
    const rec = read(args[2]);
    if (rec.kind === 'sign-off') order.signed.push(rec.artifact);
    else order.records.push(rec);
    fs.writeFileSync(file, JSON.stringify(order));
  } };
  w.run = () => judgeStep({ file, step: STEP, flow: w.flow,
    jobNumber: 'J-1', deps: w.deps });
  w.order = () => read(file);
  w.rows = () => (read(file).approvals ?? [])
    .filter((x) => x.kind === 'held');
  return w;
}

const refused = () => 'changes-asked';
const times = async (w, n) => {
  let got;
  for (let i = 0; i < n; i += 1) got = await w.run();
  return got;
};

const OLD = 'website-visuals/picture';
const by = { words: 'Once more.', by: 'Sam' };
const runs = async (w) => {
  for (let i = 0; i < 5; i += 1) await w.run();
  return w.rows().map((r) => r.matter).find((m) => m.startsWith(`${OLD}#`));
};

test('a press on the answered row buys 0; on the open row exactly 1',
  async (t) => {
    const w = world(t, { taste: true, stands: false,
      verdict: () => 'changes-asked' });
    await runs(w);
    await releaseRow(w.file, 'J-1', { matter: OLD, ...by });
    const open = await runs(w);
    assert.equal(w.makes, 2);
    assert.equal(open, `${OLD}#2`);
    await assert.rejects(releaseRow(w.file, 'J-1', { matter: OLD, ...by }),
      new RegExp(`already answered.*${open}.*Nothing was bought`, 's'));
    await runs(w);
    assert.equal(w.makes, 2, 'the old row bought a take');
    await releaseRow(w.file, 'J-1', { matter: open, ...by });
    await runs(w);
    assert.equal(w.makes, 3, 'the open row buys exactly one');
  });
