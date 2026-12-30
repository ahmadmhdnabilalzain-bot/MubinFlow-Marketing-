// picture-judge: once a ruled talk is not confirmed by both, repeated judge
// runs sign nothing and make nothing, whatever the director now says.
import { FOUND } from './lib/refused-testkit.mjs';
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judgeStep } from './lib/picture-judge.mjs';
import { doneProblems } from './lib/step-loop.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { withBasis } from './lib/judge-basis-testkit.mjs';

const STEP = 'website-visuals';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const flow = { main: async ([, file, recFile]) => {
  const order = read(file);
  const rec = read(recFile);
  if (doneProblems(rec).length) return;
  if (rec.kind === 'make') order.records.push(rec);
  else order.signed.push(rec.artifact);
  fs.writeFileSync(file, JSON.stringify(order));
} };

async function road(stands, laterApproves) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pj-'));
  const png = (n) => { const f = path.join(dir, `p${n}.png`);
    fs.writeFileSync(f, `picture ${n}`); return f; };
  const made = { artifact: STEP, role: 'generation-specialist',
    kind: 'make', round: 1, files: [png(1)], findings: 0, points: [],
    returns: 0, decidedBy: null, done: true, talks: [],
    orderFileVersion: 1 };
  const file = path.join(dir, 'order.json');
  fs.mkdirSync(path.join(dir, 'docs'));
  fs.writeFileSync(file, JSON.stringify(withBasis(dir, {
    client: 'c', orderVersion: 1,
    records: [made], signed: ['website-concept'] })));
  const seen = { makes: 0, judged: 0, rules: 0, withheld: 0 };
  let approve = false;
  let pictures = 1;
  const ask = async ({ task, model }) => {
    const units = { tokensIn: 0, tokensOut: 0 };
    let text = had('I have it.');
    if (task.includes('"confirmed"')) {
      seen.withheld += 1;
      text = '{"confirmed":false,"words":"No."}';
    } else if (task.startsWith('Judge the ')) {
      seen.judged += 1;
      const version = /^Version: (\w+)$/m.exec(task)[1];
      text = `VERDICT: ${approve ? 'approved' : 'changes-asked'}\n`
        + `Version: ${version}\n- the light is flat\n${FOUND}`;
    } else if (task.startsWith('The manager ruled')) {
      text = 'I will compose the step from the brand.';
    } else if (task.startsWith('Rule on this talk')) {
      seen.rules += 1;
      text = ruled('the step is made again.', stands);
    }
    return { text, model, costUsd: 0, units };
  };
  const make = async () => { seen.makes += 1; pictures += 1;
    return { ok: true, records: [{ ...made, files: [png(pictures)] }] }; };
  const hold = path.join(dir, 'hold.json');
  fs.writeFileSync(hold, '{"held":false,"needs":[]}');
  process.env.MF_JUDGING_HOLD_FILE = hold;
  delete process.env.MF_JUDGED_RUNS_FILE;
  const deps = { ask, make, jobsRoot: dir,
    loopCfg: { reviewHold: { held: false } } };
  const run = () => judgeStep({ file, step: STEP, flow, jobNumber: 'J-1',
    deps }).catch((e) => ({ ok: false, message: `THREW ${e.message}` }));
  const state = () => ({ signed: read(file).signed.includes(STEP),
    talks: (read(file).talks ?? []).map((t) =>
      `${t.state}/${t.ruler ? 'ruled' : '-'}`).join() });
  let out;
  for (let n = 0; n < 6 && !seen.rules; n += 1) out = await run();
  const atRuling = { ...seen, ...state() };
  approve = laterApproves;
  for (let n = 0; n < 3; n += 1) out = await run();
  return { atRuling, after: { ...seen, ...state(), out } };
}

for (const stands of [true, false]) {
  for (const approves of [false, true]) {
    test(`ruled, unconfirmed: stands ${stands}, later approve ${approves}`,
      async () => {
        const { atRuling, after } = await road(stands, approves);
        assert.ok(atRuling.rules, 'a manager ruled');
        assert.equal(after.signed, false, 'nothing is signed');
        assert.equal(after.makes, atRuling.makes, 'nothing is made');
      });
  }
}
