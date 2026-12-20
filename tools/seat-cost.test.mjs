// LEDGER 4td: a seat's reply has a spend cap held before the call, and
// the call is lean: it carries no host skills, commands or tool
// servers. A fake `claude` stands in for the model.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { main, claudeArgs, LEAN } from './claude-seat.mjs';
import {
  DEFAULT_SEAT_CAP_USD, estimateSeatUsd, seatCapUsd, seatCostProblem,
} from './lib/seat-cost.mjs';

test('4td: the default cap is USD 0.25 and can be set', () => {
  assert.equal(DEFAULT_SEAT_CAP_USD, 0.25);
  assert.equal(seatCapUsd({}), 0.25);
  assert.equal(seatCapUsd({ MF_SEAT_REPLY_CAP_USD: '0.5' }), 0.5);
  assert.equal(seatCapUsd({ MF_SEAT_REPLY_CAP_USD: 'x' }), 0.25);
  assert.equal(seatCapUsd({ MF_SEAT_REPLY_CAP_USD: '-1' }), 0.25);
});

test('4td: the estimate grows with the packed input', () => {
  const small = estimateSeatUsd('sonnet', 'a'.repeat(20_000), 'hi');
  const big = estimateSeatUsd('sonnet', 'a'.repeat(200_000), 'hi');
  assert.ok(small < 0.25, `small ${small}`);
  assert.ok(big > 0.25, `big ${big}`);
  assert.equal(seatCostProblem('sonnet', 'a'.repeat(20_000), 'hi'), null);
  assert.match(seatCostProblem('sonnet', 'a'.repeat(200_000), 'hi'),
    /cap for a seat's reply is USD 0.25/);
});

test('4td: a lean call drops skills, commands and tool servers', () => {
  const lean = claudeArgs('sonnet', 's', true);
  for (const f of LEAN) assert.ok(lean.includes(f), f);
  assert.ok(!claudeArgs('sonnet', 's', false)
    .includes('--disable-slash-commands'));
});

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seat-cost-'));
  const bin = path.join(dir, 'bin');
  fs.mkdirSync(bin);
  const log = path.join(dir, 'argv.json');
  fs.writeFileSync(path.join(bin, 'claude'), '#!/usr/bin/env node\n'
    + `require('fs').writeFileSync(${JSON.stringify(log)}, `
    + 'JSON.stringify(process.argv.slice(2)));\n'
    + 'process.stdin.resume();process.stdin.on("end",()=>console.log('
    + 'JSON.stringify({result:"ok",total_cost_usd:0.01,'
    + 'session_id:"s",modelUsage:{"claude-sonnet-5-5":{}},'
    + 'usage:{input_tokens:1,output_tokens:1}})));\n', { mode: 0o755 });
  process.env.PATH = `${bin}${path.delimiter}${process.env.PATH}`;
  process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
  return { dir, log };
}
const call = (dir, task, extra = []) => main(['--model',
  'claude-sonnet-5-5', '--task', task, '--out', path.join(dir, 'o.md'),
  '--job', 'INT-seat-cost', '--step', 'support-managing-director-r1',
  '--role', 'managing-director', '--work', 'reply', ...extra]);

test('planted: a reply over the cap is refused before any model call',
  async () => {
    const { dir, log } = world();
    const task = path.join(dir, 't.md');
    fs.writeFileSync(task, 'x'.repeat(400_000));
    await assert.rejects(() => call(dir, task), /seat spend refused/);
    assert.equal(fs.existsSync(log), false, 'the model was called');
  });

test('a reply under the cap is made, lean', async () => {
  const { dir, log } = world();
  const task = path.join(dir, 't.md');
  fs.writeFileSync(task, '{"message":"where is my zip?"}');
  await call(dir, task);
  const argv = JSON.parse(fs.readFileSync(log, 'utf8'));
  for (const f of LEAN) assert.ok(argv.includes(f), f);
  assert.equal(fs.readFileSync(path.join(dir, 'o.md'), 'utf8'), 'ok');
});

test('the cap is set by the environment, before the call', async () => {
  const { dir, log } = world();
  const task = path.join(dir, 't.md');
  fs.writeFileSync(task, 'hello');
  process.env.MF_SEAT_REPLY_CAP_USD = '0.01';
  try {
    await assert.rejects(() => call(dir, task), /seat spend refused/);
    assert.equal(fs.existsSync(log), false);
  } finally { delete process.env.MF_SEAT_REPLY_CAP_USD; }
});
