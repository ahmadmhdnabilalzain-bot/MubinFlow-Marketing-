// A picture made on a ruling stays made: a run that dies after it is filed
// reads it next time, and buys no other (picture-talk).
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
import { doorSeats } from './lib/talk-seats.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { noAnswer } from './lib/seat-silence.mjs';

const STEP = 'website-visuals';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const flow = { main: async ([, file, recFile]) => {
  const order = read(file);
  const rec = read(recFile);
  if (doneProblems(rec).length) return;
  if (rec.kind === 'make') order.records.push(rec);
  else order.signed.push(rec.artifact);
  fs.writeFileSync(file, JSON.stringify(order));
  killed?.(file);
} };
let killed;

async function road(hush = 0) {
  let quiet = hush;
  const stands = false;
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
    if (quiet && seen.makes === 2 && task.startsWith('Judge the ')) {
      quiet -= 1;
      throw noAnswer('the director gave no answer');
    } else if (task.startsWith('Judge the ')) {
      seen.judged += 1;
      const version = /^Version: (\w+)$/m.exec(task)[1];
      const yes = approve || (hush && seen.makes === 2);
      text = `VERDICT: ${yes ? 'approved' : 'changes-asked'}\n`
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
  // the dead run's file, as it stood when the ruled picture was filed
  let dead;
  killed = (f) => {
    if (!hush && seen.rules && !dead) dead = fs.readFileSync(f);
  };
  for (let n = 0; n < 3 && !dead; n += 1) await run();
  // both makes are spent: a person's release buys the one on the ruling
  const [talk] = read(file).talks;
  await releaseRow(file, 'J-1', { matter: talk.id, by: 'account-manager',
    words: 'One more picture.' }, doorSeats((q) => ask(q), ' '));
  for (let n = 0; n < 5 && !dead; n += 1) await run();
  const bought = seen.makes;
  if (dead) fs.writeFileSync(file, dead);
  approve = true;
  for (let n = 0; n < 4; n += 1) {
    await run();
  }
  return { seen, bought, dead: !!dead, state: state(), quiet };
}

test('a picture made on the ruling is read, not bought again', async () => {
  const got = await road();
  assert.ok(got.dead, 'a run stopped after the ruled picture');
  assert.equal(got.seen.makes, got.bought, 'no other picture is bought');
  assert.ok(got.state.signed, 'the ruled picture is read and passed');
});

for (const hush of [1, 4]) {
  test(`a ruled picture waits for a director silent ${hush} times`,
    async () => {
      const got = await road(hush);
      assert.equal(got.quiet, 0, 'every silence was met');
      assert.equal(got.seen.makes, 2, 'no other picture is bought');
      assert.ok(got.state.signed, 'the ruled picture is read and passed');
    });
}
