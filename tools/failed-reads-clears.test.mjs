// Every row a failed read files ends by itself once the file is back: no
// person needed. A run that says ok is not told as held, and no paid make
// goes out on papers that cannot all be read.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import { openRows } from './lib/held-rows.mjs';
import { sweepHeld } from './lib/held-sweep.mjs';
import { claim } from './lib/paid-jobs.mjs';
import { withOutcome } from './lib/run-outcome.mjs';
import { orderTalkProblems } from './lib/talk-gate.mjs';
import { gatedCommand, withUsage } from './lib/usage.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'clears-'));
const put = (f, t) => {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, typeof t === 'string' ? t : JSON.stringify(t));
  return f;
};
const listed = (d) => ['held.json', 'order.json'].flatMap((n) => {
  const f = path.join(d, n);
  if (!fs.existsSync(f)) return [];
  const v = JSON.parse(fs.readFileSync(f, 'utf8'));
  return Array.isArray(v) ? v : v.approvals ?? [];
});

function world() {
  const root = temp();
  process.env.MF_JOBS_ROOT = root;
  const job = path.join(root, 'internal', 'INT-j');
  put(path.join(job, 'order-file', 'order-id.json'), { orderId: 'order-1' });
  const order = { jobNumber: 'INT-j', orderId: 'order-1', records: [] };
  const file = put(path.join(job, 'order.json'), order);
  return { root, job, order, file };
}

for (const where of ['in the job', 'elsewhere, with a job', 'no job']) {
  test(`a paid record's row goes once it is back: ${where}`, async () => {
    const w = world();
    const paid = where === 'in the job' ? path.join(w.job, 'paid') : temp();
    const record = put(path.join(paid, 'k.json'), '{"ki');
    const go = () => claim(paid, 'k');
    await assert.rejects(async () => (where === 'no job' ? go()
      : withUsage({ job: 'INT-j', root: w.root, dir: w.job },
        async () => go())), /cannot be read/);
    assert.equal([...listed(paid), ...listed(w.job)].length, 1);
    put(record, { kind: 'x' });
    sweepHeld(w.file, 'INT-j');
    orderTalkProblems(w.order, w.root, w.file);
    claim(paid, 'k').done();
    assert.deepEqual([...listed(paid), ...listed(w.job)], []);
  });
}

test('a talk file and a paper row go once back, by the sweep', () => {
  const w = world();
  const talks = put(path.join(w.job, 'talks', 'x.json'), '[{');
  const intake = put(path.join(w.job, 'intake.json'), '{"a');
  put(w.file, { ...w.order, intake: { file: intake } });
  sweepHeld(w.file, 'INT-j');
  assert.equal(openRows(w.file, 'INT-j').length, 2);
  put(talks, []);
  put(intake, {});
  sweepHeld(w.file, 'INT-j');
  assert.deepEqual(openRows(w.file, 'INT-j'), []);
});

test('a run that says ok is not told as held once the file is back',
  async () => {
    const w = world();
    const intake = put(path.join(w.job, 'intake.json'), '{"a');
    put(w.file, { ...w.order, intake: { file: intake } });
    sweepHeld(w.file, 'INT-j');
    put(intake, {});
    const said = await withOutcome(w.file, async () => ({ ok: true }), 'INT-j');
    assert.equal(said.ok, true);
  });

test('a held list set aside holds the gate, not only a row', () => {
  const w = world();
  const list = path.join(w.job, 'held.json');
  fs.rmSync(w.file);
  fs.symlinkSync('held.json', list);
  for (let n = 0; n < 2; n += 1) {
    assert.match(orderTalkProblems(w.order, w.root).join(),
      /held(\.json| list)/);
  }
});

test('no paid make goes out on papers that cannot all be read', async () => {
  const w = world();
  const intake = put(path.join(w.job, 'intake.json'), '{"a');
  put(w.file, { ...w.order, intake: { file: intake } });
  let ran = 0;
  await assert.rejects(withUsage({ job: 'INT-j', root: w.root, dir: w.job,
    step: 'make', role: 'copywriter',
    service: 'social-content' }, () => gatedCommand(
    { provider: 'anthropic', model: 'claude-sonnet-5-6', system: 's',
      prompt: 'p' }, async () => { ran += 1; return { text: 'x' }; })),
  /cannot be read/);
  assert.equal(ran, 0);
  assert.equal(openRows(w.file, 'INT-j').length, 1);
});

test('every door that marks a call as sent has asked the gate first', () => {
  const src = fs.readFileSync(new URL('lib/usage.mjs', import.meta.url),
    'utf8');
  const doors = src.split(/\n(?=(?:export )?(?:async )?function )/);
  const sends = doors.filter((d) => d.includes('outcome: "pending"'));
  assert.ok(sends.length >= 3, `only ${sends.length} doors found`);
  for (const d of sends) {
    const asked = d.indexOf('folder(c)');
    assert.ok(asked >= 0 && asked < d.indexOf('outcome: "pending"'),
      d.split('\n')[0]);
  }
  assert.match(src, /function folder\(c\) \{[^]{0,300}papersUnread/);
});
