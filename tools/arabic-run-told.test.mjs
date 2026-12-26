// The Arabic gate's own run: a text it holds has one row, on the order the
// run belongs to, else on the list of all jobs, and an approving run closes
// it.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { run } from './arabic-gate.mjs';
import { openRows } from './lib/held-rows.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'arabic-told-'));
const LINES = [{ id: 'a', ar: 'نص', en: 'text' }];
/** The gate with stand-in seats: `answer()` is what its run comes to. */
const gate = (answer) => ({ marketingRuntimeSeats: () => ({}),
  marketingClaudeSeat: () => ({}), marketingRulerModel: () => 'm',
  marketingArabicRecordJson: () => '{}',
  marketingArabicApproved: async () => answer() });
const held = () => ({ approved: false, lines: LINES, record: { rounds: [],
  heldBecause: 'the second reader: the verb is wrong' } });
const approved = () => ({ approved: true, lines: LINES,
  record: { rounds: [] } });

/** One run of a client group under `job`, with stand-ins. */
function world(job) {
  const root = temp();
  process.env.MF_JOBS_ROOT = root;
  const out = temp();
  const go = (answer) => run('plain', { job, 'jobs-root': root, out,
    log: path.join(out, 'spend.jsonl') }, { gate: gate(answer),
    lines: LINES });
  const team = () => (fs.existsSync(path.join(root, 'held.json'))
    ? JSON.parse(fs.readFileSync(path.join(root, 'held.json'))) : []);
  return { root, go, team };
}
const says = (rows, ...parts) => {
  assert.equal(rows.length, 1, JSON.stringify(rows));
  assert.equal(rows[0].matter, 'arabic-approve/plain');
  assert.equal(rows[0].to, 'account-manager');
  for (const p of parts) assert.ok(rows[0].why.includes(p), rows[0].why);
};

test('held for an order: one row on that order, gone once approved',
  async () => {
    const w = world('J-7');
    const file = path.join(w.root, 'J-7', 'order.json');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, '{"jobNumber":"J-7"}');
    assert.equal(await w.go(held), 3);
    assert.equal(await w.go(held), 3);
    says(openRows(file, 'J-7'), 'the verb is wrong', 'cd ');
    assert.deepEqual(w.team(), []);
    assert.equal(await w.go(approved), 0);
    assert.deepEqual(openRows(file, 'J-7'), []);
  });

test('held for no order: one row on the list of all jobs', async () => {
  const w = world('INT-w-arabic');
  await w.go(held);
  await w.go(held);
  says(w.team(), 'the verb is wrong', 'cd ');
  await w.go(approved);
  assert.deepEqual(w.team(), []);
});

test('a seat call that throws: one row, and the throw stands',
  async () => {
    const w = world('INT-w-arabic');
    const down = () => { throw new Error('the seat is down'); };
    await assert.rejects(w.go(down), /seat is down/);
    await assert.rejects(w.go(down), /seat is down/);
    says(w.team(), 'the seat is down');
    await w.go(approved);
    assert.deepEqual(w.team(), []);
  });
