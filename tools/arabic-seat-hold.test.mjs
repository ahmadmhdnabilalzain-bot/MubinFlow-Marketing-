// The Arabic gate's seat is its own process. The owner's judging hold
// (LEDGER 4oj) must read the order of the job it was started for: open
// for the order the owner lifted (4pq), shut for every other one.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { marketingClaudeSeat } from
  '../packages/arabic-gate/src/seats-live.ts';

const root = path.resolve(import.meta.dirname, '..');

/** A repo root whose claude-seat only asks the real hold. */
function standIn(t, orderId) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seat-hold-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const job = path.join(dir, 'jobs', 'internal', 'INT-x', 'order-file');
  fs.mkdirSync(job, { recursive: true });
  fs.writeFileSync(path.join(job, 'order-id.json'),
    JSON.stringify({ orderId }));
  fs.mkdirSync(path.join(dir, 'tools'));
  fs.writeFileSync(path.join(dir, 'tools', 'claude-seat.mjs'),
    `import fs from 'node:fs';
import { assertJudgingOpen } from '${root}/tools/lib/judging-hold.mjs';
try { assertJudgingOpen('the seat'); } catch (e) {
  console.error(e.message); process.exit(1);
}
const a = process.argv;
fs.writeFileSync(a[a.indexOf('--out') + 1], 'answered');
`);
  const seat = marketingClaudeSeat('arabic-editor', { repo: dir,
    role: 'arabic-editor', job: 'INT-x', step: 'copy',
    jobsRoot: path.join(dir, 'jobs') }, 'stand-in');
  return () => seat.ask('task');
}

test('the seat of the lifted order passes the hold', async (t) => {
  assert.equal(await standIn(t, 'mubinflow-ae-site')(), 'answered');
});

test('the seat of any other order is still refused', async (t) => {
  await assert.rejects(standIn(t, 'another-client-site'),
    /judging is held by the owner.*another-client-site is not lifted/s);
});
