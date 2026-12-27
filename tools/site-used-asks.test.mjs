// The producer's sentence on what it built from is asked three times. A
// silence uses up no asking; three failures hold on one row whose go-on
// asks three times anew; a kept answer is never bought again.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { noAnswer } from './lib/seat-silence.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { usedRows } from './lib/site-used.mjs';

const AT = 'assessment-website@1';
const ASK = [`add to \`used\` your own sentence for ${AT}: what you took `
  + 'from it, or `wrong` true and what is wrong'];
const store = { list: async () => ({ ok: true, records: [{ record: {
  body: { finding: 'the menu is hidden' },
  envelope: { author: 'web-developer' } } }] }) };
const BUILT = { envelope: { builtFrom: [] }, body: { aim: 'the menu' } };
const GOOD = JSON.stringify({ [AT]: { words: 'It names the menu.',
  wrong: false }, own: { wrong: false } });

function rig() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'used-asks-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J1', talks: [] }));
  const order = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  const run = async (seat) => {
    const ctx = { order: order(), seat, cacheDir: path.join(dir, 'cache') };
    ctx.save = () => fs.writeFileSync(file, JSON.stringify(ctx.order));
    const got = await usedRows(ctx, { client: 'c1', store },
      'website-brief', 'account-manager', ASK, BUILT)
      .catch((e) => ({ threw: e.message }));
    ctx.save();
    return got;
  };
  const rows = () => order().approvals ?? [];
  const goOn = () => releaseRow(file, 'J1', { matter: rows()[0].matter,
    words: 'Ask it again.', by: 'account-manager' });
  return { dir, file, run, rows, goOn };
}

const seatOf = (say) => {
  const paid = [];
  return { paid, seat: async () => {
    paid.push(1);
    return say();
  } };
};

test('three failures: one row; a go-on asks three times anew', async () => {
  const r = rig();
  const junk = seatOf(() => 'no answer in shape');
  for (let i = 0; i < 6; i += 1) await r.run(junk.seat);
  assert.equal(junk.paid.length, 3);
  assert.equal(r.rows().length, 1);
  assert.match(r.rows()[0].why, /words alone ask nothing/i);
  await r.goOn();
  for (let i = 0; i < 6; i += 1) await r.run(junk.seat);
  assert.equal(junk.paid.length, 6);
  assert.equal(r.rows().length, 1);
  await r.goOn();
  const good = seatOf(() => GOOD);
  assert.equal((await r.run(good.seat)).rows.length, 1);
  assert.deepEqual(r.rows(), []);
  await r.run(good.seat);
  assert.equal(good.paid.length, 1);
});

test('a silence uses up no asking: the row has the clock', async () => {
  const r = rig();
  const silent = seatOf(() => { throw noAnswer('seat down'); });
  for (let i = 0; i < 8; i += 1) await r.run(silent.seat);
  assert.deepEqual(r.rows().map((x) => x.clock), [true]);
  const good = seatOf(() => GOOD);
  assert.equal((await r.run(good.seat)).rows.length, 1);
  assert.deepEqual(r.rows(), []);
});

test('killed between the go-on and the ask: one set of asks', async () => {
  const r = rig();
  const junk = seatOf(() => 'no');
  for (let i = 0; i < 3; i += 1) await r.run(junk.seat);
  await r.goOn();
  const code = `import fs from 'node:fs';
import { usedRows } from './tools/lib/site-used.mjs';
await usedRows({ order: JSON.parse(fs.readFileSync(${JSON.stringify(r.file)
  }, 'utf8')), cacheDir: ${JSON.stringify(path.join(r.dir, 'cache'))},
  save: () => {}, seat: async () => process.kill(process.pid, 'SIGKILL') },
  { client: 'c1', store: { list: async () => (${JSON.stringify(
    await store.list())}) } }, 'website-brief', 'account-manager',
  ${JSON.stringify(ASK)}, ${JSON.stringify(BUILT)});`;
  assert.throws(() => execFileSync(process.execPath, ['--import', 'tsx',
    '--input-type=module', '-e', code], { stdio: 'ignore' }),
  { signal: 'SIGKILL' });
  for (let i = 0; i < 6; i += 1) await r.run(junk.seat);
  // the ask under the kill was counted before it was paid for
  assert.equal(junk.paid.length, 3 + 2);
  assert.equal(r.rows().length, 1);
});
