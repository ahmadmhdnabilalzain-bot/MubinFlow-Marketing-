// An approval holds for the very bytes its seat was handed. A file rewritten
// while the seat reads takes no approval and is judged anew; one row only
// if that repeats. The real `approve` command and picture judge, a stand-in
// model call, USD 0.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { approveCommand } from './lib/approve-command.mjs';
import { withBasis } from './lib/judge-basis-testkit.mjs';
import { markOf } from './lib/make-util.mjs';
import { judgeStep } from './lib/picture-judge.mjs';

const ART = 'marketing-strategy';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'print-'));

function world() {
  const dir = tmp();
  const doc = path.join(dir, 'strategy.json');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(doc, '{"v":1}');
  let order = { jobNumber: 'J1', signed: [], records: [{ artifact: ART,
    kind: 'make', role: 'marketing-strategist', files: [doc] }] };
  let during = () => {};
  const read = [];
  const call = async (q) => {
    read.push(q.task);
    during();
    return { model: q.model, costUsd: 0,
      text: '{"verdict":"approve","reasons":["reads well"]}' };
  };
  const run = async () => {
    const { log, error } = console;
    console.log = () => {};
    console.error = () => {};
    try {
      fs.writeFileSync(file, JSON.stringify(order));
      await approveCommand(file, ART, {}, { call,
        read: () => structuredClone(order),
        write: (_f, o) => { order = o; },
        needsOf: () => ({ needs: [] }) });
    } finally {
      Object.assign(console, { log, error });
      process.exitCode = 0;
    }
  };
  const of = (kind) => (order.approvals ?? [])
    .filter((r) => r.kind === kind);
  let n = 1;
  return { run, of, read, doc, order: () => order,
    still: () => { during = () => {}; },
    rewritten: () => { during = () => {
      n += 1;
      fs.writeFileSync(doc, `{"v":${n}}`);
    }; } };
}

test('a file rewritten while it is read takes no approval', async () => {
  const w = world();
  w.rewritten();
  await w.run();
  assert.equal(w.of('approval').length, 0, 'unread text was approved');
  assert.deepEqual(w.order().signed, []);
  assert.equal(w.of('held').length, 0, 'a row on the first time');
  await w.run();
  await w.run();
  assert.deepEqual(w.of('held').map((r) => r.matter), [`moved:${ART}`]);
  assert.equal(w.of('approval').length, 0);
  w.still();
  await w.run();
  assert.deepEqual(w.order().signed, [ART]);
  assert.equal(w.of('held').length, 0, 'the row outlived the approval');
  const [a] = w.of('approval');
  const last = fs.readFileSync(w.doc, 'utf8');
  assert.equal(a.docMark, markOf(last));
  assert.ok(w.read.at(-1).includes(last), 'approved, but never read');
  assert.equal(a.handed, undefined);
});

const STEP = 'website-visuals';
const hold = (body) => {
  const at = path.join(tmp(), 'hold.json');
  fs.writeFileSync(at, JSON.stringify(body));
  return at;
};

function picture() {
  process.env.MF_JUDGING_HOLD_FILE = hold({ held: false, needs: [] });
  delete process.env.MF_JUDGED_RUNS_FILE;
  const dir = tmp();
  const png = path.join(dir, 'a.png');
  fs.writeFileSync(png, 'one');
  const made = { artifact: STEP, role: 'generation-specialist',
    kind: 'make', round: 1, files: [png], findings: 0, points: [],
    returns: 0, decidedBy: null, done: true, orderFileVersion: 1 };
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(withBasis(dir, { client: 'c',
    orderVersion: 1, records: [made],
    signed: ['website-concept', 'website-concept-pictures'] })));
  fs.mkdirSync(path.join(dir, 'docs'));
  let writes = 0;
  const signed = [];
  const run = (rewrite) => judgeStep({ file, step: STEP, jobNumber: 'J-1',
    flow: { main: async ([, , rec]) => { signed.push(rec); } },
    deps: { loopCfg: { reviewHold: { held: false } },
      ask: async ({ task }) => {
        if (rewrite) fs.writeFileSync(png, `other ${writes += 1}`);
        return { model: 'claude-opus-4-1', costUsd: 0, units: {},
          text: 'VERDICT: approved\n'
            + `Version: ${/^Version: (\w+)$/m.exec(task)[1]}\n` };
      } } });
  const order = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  return { run, order, signed, png };
}

test('a picture rewritten while it is judged takes no approval', async () => {
  const w = picture();
  const rows = () => (w.order().approvals ?? [])
    .filter((r) => r.kind === 'held' && r.matter === `moved:${STEP}`);
  const approvals = () => (w.order().approvals ?? [])
    .filter((r) => r.kind === 'approval');
  const first = await w.run(true);
  assert.match(first.message, /changed while creative-director/);
  assert.equal(approvals().length, 0, 'an unseen picture was approved');
  assert.equal(w.signed.length, 0);
  assert.equal(rows().length, 0, 'a row on the first time');
  await w.run(true);
  assert.equal(rows().length, 1);
  await w.run(false);
  assert.equal(rows().length, 0);
  assert.equal(approvals().length, 1);
  assert.equal(approvals()[0].docMark,
    markOf(fs.readFileSync(w.png, 'utf8')));
});
