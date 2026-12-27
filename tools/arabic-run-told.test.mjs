// The Arabic gate's own run: a text it holds has one row, on the order the
// run belongs to, else on the list of all jobs, and an approving run closes
// it.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { run } from './arabic-gate.mjs';
import { openRows } from './lib/held-rows.mjs';
import { closeLostRow, releaseRow, releaseTeamRow }
  from './lib/talk-release.mjs';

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
/** The command of a row, as a shell would read it: up to the comment. */
const command = (row) => row.why.slice(row.why.indexOf(': cd ') + 2)
  .split(' #')[0];
const says = (rows, ...parts) => {
  assert.equal(rows.length, 1, JSON.stringify(rows));
  assert.match(rows[0].matter, /^arabic-approve\/[\w-]+\/plain$/);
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

test('the row\'s command is read as printed, no dot on its last word',
  async () => {
    const w = world('J-7');
    await w.go(held);
    const [row] = w.team();
    assert.match(row.why, / #\.?$/);
    assert.doesNotMatch(command(row), /\.$/);
  });

test('an account manager\'s release takes no row the gate still holds',
  async () => {
    const w = world('J-7');
    const file = path.join(w.root, 'J-7', 'order.json');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, '{"jobNumber":"J-7"}');
    await w.go(held);
    const [row] = openRows(file, 'J-7');
    await releaseRow(file, 'J-7', { matter: row.matter, words: 'Seen.',
      by: 'account-manager' });
    assert.equal(openRows(file, 'J-7').length, 1);
  });

test('on the list of all jobs each job has its own row', async () => {
  const w = world('J-8');
  await w.go(held);
  const other = (answer) => run('plain', { job: 'J-9', 'jobs-root': w.root,
    out: temp(), log: path.join(temp(), 'spend.jsonl') },
  { gate: gate(answer), lines: LINES });
  await other(held);
  assert.equal(w.team().length, 2);
  await other(approved);
  assert.deepEqual(w.team().map((r) => r.matter),
    ['arabic-approve/J-8/plain']);
  // and the list's own release leaves it, naming how it closes
  assert.equal(releaseTeamRow(w.team()[0].matter, 'Seen.',
    'account-manager'), 'gate');
  assert.equal(closeLostRow(w.team()[0].matter), false);
  assert.equal(w.team().length, 1);
});

/** The row's give-up command, its why filled in, pasted into a new login
 * shell somewhere else with nothing set. */
const giveUp = (row) => spawnSync('bash', ['-lc', row.why
  .split('given up: ')[1].split(' #')[0]
  .replace("'<why>'", "'The client stopped.'")], { cwd: os.tmpdir(),
  encoding: 'utf8', env: { HOME: os.homedir(), PATH: '/usr/bin:/bin' } });

for (const [name, ordered] of [['an order', true], ['no order', false]]) {
  test(`a job given up closes its own row only, on record: ${name}`,
    async () => {
      const w = world('J-7');
      const file = path.join(w.root, 'J-7', 'order.json');
      if (ordered) {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, '{"jobNumber":"J-7"}');
      }
      const rows = () => (ordered ? openRows(file, 'J-7') : w.team());
      await w.go(held);
      // another job's row, on the list of all jobs
      await run('plain', { job: 'J-9', 'jobs-root': w.root, out: temp(),
        log: path.join(temp(), 'spend.jsonl') },
      { gate: gate(held), lines: LINES });
      const got = giveUp(rows().find((r) => r.matter.includes('J-7')));
      assert.equal(got.status, 0, got.stderr);
      const left = [...(ordered ? openRows(file, 'J-7') : []), ...w.team()]
        .map((r) => r.matter);
      assert.deepEqual([...new Set(left)], ['arabic-approve/J-9/plain']);
      const kept = JSON.parse(fs.readFileSync(path.join(ordered
        ? path.dirname(file) : w.root, 'given-up.json')));
      assert.deepEqual(kept.map((r) => [r.matter, r.by, r.why]),
        [['arabic-approve/J-7/plain', 'account-manager',
          'The client stopped.']]);
      // it approves nothing: the same job asks the gate again
      await w.go(held);
      assert.ok(rows().some((r) => r.matter === 'arabic-approve/J-7/plain'));
    });
}
