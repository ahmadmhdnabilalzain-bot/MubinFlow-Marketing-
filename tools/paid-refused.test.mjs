// An answer the reading function refuses is as broken as one that cannot be
// used at all: bought anew once at once, then by the clock, with one row;
// and a release of that row buys exactly one more, at once.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './lib/claude-ask.mjs';
import { writeCap, withUsage } from './lib/usage.mjs';
import { answeredMedia, command, hasFile } from './lib/paid-answers.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const dir = tempDir('paid-refused-');
const calls = path.join(dir, 'calls');
fs.mkdirSync(path.join(dir, 'bin'));
fs.writeFileSync(calls, '');
fs.writeFileSync(path.join(dir, 'bin', 'claude'), `#!/usr/bin/env node
const fs = require("fs");
const a = process.argv.slice(2);
process.stdin.resume();
process.stdin.on("end", () => {
  fs.appendFileSync(${JSON.stringify(calls)}, "x");
  console.log(JSON.stringify({ type: "result", total_cost_usd: 0.01,
    result: "a name", session_id: "s", usage: {},
    modelUsage: { [a[a.indexOf("--model") + 1]]: {} } }));
});
`, { mode: 0o755 });
process.env.PATH = `${path.join(dir, 'bin')}${path.delimiter}${
  process.env.PATH}`;
process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
process.env.MF_WARM_FILE = path.join(dir, 'warm.json');
const folder = path.join(dir, 'jobs', 'internal', 'INT-refused');
writeCap(folder, 100);
const orderFile = path.join(folder, 'order.json');

const at = (step) => ({ job: 'INT-refused', step, role: 'logo-designer',
  service: 'logo-and-identity' });
const ask = (step, read, task = 'Name one bakery.') => withUsage(at(step),
  () => claudeAsk({ model: 'claude-sonnet-5-6', system: 'You answer.',
    task, work: 'draft', ...(read && { read }) }));
const refusing = (step) => () => ask(step, () => null);
const bought = () => fs.readFileSync(calls, 'utf8').length;
/** How many were bought by each run of `fn`. */
const runs = async (fn, n, throwing = false) => {
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const was = bought();
    await command(async () => {
      await fn();
      if (throwing) throw new Error('refused');
    }).catch(() => {});
    out.push(bought() - was);
  }
  return out;
};
const sum = (list) => list.reduce((a, b) => a + b, 0);
const rowsOf = (step) => openRows(orderFile, 'INT-refused')
  .filter((r) => r.matter.startsWith(`answer ${step} `));
const release = (step) => releaseRow(orderFile, 'INT-refused',
  { matter: rowsOf(step)[0].matter, words: 'Ask now.', by: 'x' });
async function later(fn) {
  const Real = Date.now;
  let ahead = 0;
  Date.now = () => Real() + ahead;
  try { await fn((ms) => { ahead += ms; }); } finally { Date.now = Real; }
}
const MIN = 60_000;

test('refused every run: once more at once, then by the clock, one row',
  () => later(async (wait) => {
    const one = refusing('every');
    assert.deepEqual(await runs(one, 6), [1, 1, 0, 0, 0, 0]);
    assert.equal(rowsOf('every').length, 1);
    assert.equal(rowsOf('every')[0].clock, true);
    assert.ok(Date.parse(rowsOf('every')[0].next) > Date.now());
    for (const [ms, n] of [[11 * MIN, 1], [30 * MIN, 0], [31 * MIN, 1],
      [120 * MIN, 0], [241 * MIN, 1], [361 * MIN, 1]]) {
      wait(ms);
      assert.equal(sum(await runs(one, 3)), n, `after ${ms / MIN}`);
    }
    assert.equal(rowsOf('every').length, 1);
    // a changed question starts anew
    const other = () => ask('every', () => null, 'Name one florist.');
    assert.deepEqual(await runs(other, 3), [1, 1, 0]);
  }));

test('a release buys exactly one, at once, with a reading function', async () => {
  const one = refusing('freed');
  await runs(one, 3);
  await release('freed');
  assert.deepEqual(await runs(one, 3), [1, 0, 0]);
  assert.equal(rowsOf('freed').length, 1);
});

test('a release buys exactly one, at once, while a new answer is unproved',
  () => later(async (wait) => {
    const one = () => ask('unproved');
    await runs(one, 6, true);
    wait(11 * MIN);
    await runs(one, 1, true);
    wait(75 * MIN);
    await runs(one, 1, true);
    await release('unproved');
    assert.deepEqual(await runs(one, 3, true), [1, 0, 0]);
    assert.equal(rowsOf('unproved').length, 1);
  }));

test('a released ask that reads well takes its row off', async () => {
  let good = false;
  const one = () => ask('mended', () => (good ? 'ok' : null));
  await runs(one, 3);
  await release('mended');
  good = true;
  assert.deepEqual(await runs(one, 3), [1, 0, 0]);
  assert.equal(rowsOf('mended').length, 0);
});

test('a render with no file is refused the same way', async () => {
  let paid = 0;
  const one = () => withUsage(at('picture'), () => answeredMedia(
    { prompt: 'a shop' }, async () => {
      paid += 1;
      return { ok: true, files: [new Uint8Array()] };
    }, hasFile));
  for (let i = 0; i < 4; i += 1) await command(one).catch(() => {});
  assert.equal(paid, 2);
  assert.equal(rowsOf('picture').length, 1);
});
