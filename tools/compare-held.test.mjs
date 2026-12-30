// A build comparison that failed in all its tries is held on one row
// whose go-on, by the release tool, asks three times anew; words alone
// ask nothing, and a new build asks nothing of the old row.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import test from 'node:test';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { read, run, seat, world } from './lib/build-match-testkit.mjs';

const unusable = (paid) => ({ ask: async () => {
  paid.push(1);
  return { text: 'no verdict here', costUsd: 0 };
} });
const rows = (w) => openRows(w.file, 'J1').map((r) => r.matter);
const goOn = (w) => releaseRow(w.file, 'J1', { matter: rows(w)[0],
  words: 'Compare it again.', by: 'account-manager' });

async function held(runs = 3) {
  const w = world();
  const paid = [];
  for (let i = 0; i < runs; i += 1) await run(w, unusable(paid));
  return { w, paid };
}

test('three failures: one row; six more runs ask nothing', async () => {
  const { w, paid } = await held();
  assert.equal(rows(w).length, 1);
  assert.match(rows(w)[0], /^build-match:compare:/);
  assert.match(read(w.file).approvals[0].why, /words alone ask nothing/i);
  for (let i = 0; i < 6; i += 1) {
    assert.equal((await run(w, unusable(paid))).told, true);
  }
  assert.equal(paid.length, 3);
  assert.equal(rows(w).length, 1);
});

test('a go-on asks again, and a judge back passes the build', async () => {
  const { w } = await held();
  await goOn(w);
  const asked = [];
  assert.deepEqual(await run(w, { ask: seat(['match'], asked) }),
    { ok: true });
  assert.equal(asked.length, 1);
  assert.deepEqual(rows(w), []);
  assert.equal(read(w.file).buildMatchTold, undefined);
});

test('after the go-on, three more failures: one row again', async () => {
  const { w, paid } = await held();
  await goOn(w);
  for (let i = 0; i < 6; i += 1) await run(w, unusable(paid));
  assert.equal(paid.length, 6);
  assert.equal(rows(w).length, 1);
});

test('a new build drops the old row and is compared', async () => {
  const { w } = await held();
  const order = read(w.file);
  order.records.push({ ...order.records[0], finished: 'b' });
  fs.writeFileSync(w.file, JSON.stringify(order));
  assert.deepEqual(await run(w, { ask: seat(['match']) }), { ok: true });
  assert.deepEqual(rows(w), []);
});

/** One run in a process of its own, killed inside its first ask. */
function killedInAsk(w) {
  const code = `import { run } from './tools/lib/build-match-testkit.mjs';
await run(${JSON.stringify(w)}, { ask: async () => {
  process.kill(process.pid, 'SIGKILL');
  await new Promise((r) => setTimeout(r, 60_000));
} });`;
  assert.throws(() => execFileSync(process.execPath, ['--import', 'tsx',
    '--input-type=module', '-e', code], { stdio: 'ignore' }),
  { signal: 'SIGKILL' });
}

test('killed between the go-on and the compare: one set of asks',
  async () => {
    const { w, paid } = await held();
    await goOn(w);
    killedInAsk(w);
    for (let i = 0; i < 6; i += 1) await run(w, unusable(paid));
    const again = read(w.file).buildMatchTries
      .filter((t) => t.kind === 'again');
    assert.equal(again.length, 1);
    assert.equal(paid.length, 6);
    assert.equal(rows(w).length, 1);
  });
