process.env.MF_USAGE_SERVICE ??= 'website';
// LEDGER 4td: a seat's reply has a spend cap held before the call, and
// the call is lean: it carries no host skills, commands or tool
// servers. A fake `claude` stands in for the model.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fileDraft, main } from './claude-seat.mjs';
import { writeCap } from './lib/usage.mjs';
import { LEAN, spawnClaude } from './lib/claude-spawn.mjs';
import { assemble as assembleRaw } from './lib/model-door.mjs';
// every call names a service (4tz); the website carries every module
const assemble = (r, root, o) => assembleRaw(r, root,
  { service: 'website', ...o });
import {
  DEFAULT_SEAT_CAP_USD, estimateSeatTokens, estimateSeatUsd, seatCapUsd,
  seatCostProblem,
} from './lib/seat-cost.mjs';

/** The caps applied: the flag read as false, whatever the file says. */
const NOCAP = { uncapped: false };
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');

test('4td: the default cap is USD 0.75 and can be set', () => {
  assert.equal(DEFAULT_SEAT_CAP_USD, 0.75);
  assert.equal(seatCapUsd({}), 0.75);
  assert.equal(seatCapUsd({ MF_SEAT_REPLY_CAP_USD: '0.3' }), 0.3);
  assert.equal(seatCapUsd({ MF_SEAT_REPLY_CAP_USD: 'x' }), 0.75);
  assert.equal(seatCapUsd({ MF_SEAT_REPLY_CAP_USD: '-1' }), 0.75);
});

test('4td: the estimate grows with the packed input', () => {
  const small = estimateSeatUsd('sonnet', 'a'.repeat(20_000), 'hi');
  const big = estimateSeatUsd('sonnet', 'a'.repeat(600_000), 'hi');
  assert.ok(small < 0.75, `small ${small}`);
  assert.ok(big > 0.75, `big ${big}`);
  assert.equal(seatCostProblem('sonnet', 'a'.repeat(20_000), 'hi', undefined,
    0, NOCAP), null);
  assert.match(seatCostProblem('sonnet', 'a'.repeat(600_000), 'hi',
    undefined, 0, NOCAP),
    /the cap is USD 0.75/);
});

test('4td: every claude command is lean, unless it asks for the repo',
  () => {
    const seen = [];
    const fake = (cmd, args) => { seen.push(args); return { on() {} }; };
    spawnClaude(['-p', '--model', 'sonnet'], {}, fake);
    spawnClaude(['-p', '--strict-mcp-config'], {}, fake);
    spawnClaude(['-p'], { repo: true }, fake);
    for (const f of LEAN) assert.ok(seen[0].includes(f), f);
    assert.equal(seen[1].filter((x) => x === '--strict-mcp-config').length,
      1);
    assert.ok(seen[1].includes('--mcp-config'));
    assert.ok(!seen[2].includes('--disable-slash-commands'));
  });

test('planted: no source starts claude except through spawnClaude', () => {
  const bad = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (['node_modules', '.next', 'dist', 'lab', '.git']
        .includes(e.name)) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(mjs|ts|tsx)$/.test(e.name)
        && !e.name.endsWith('.test.mjs')
        && /\b(spawn|spawnSync|exec|execFile|execSync)\(\s*["'`]claude["'`]/
          .test(fs.readFileSync(p, 'utf8'))
        && !p.endsWith('claude-spawn.mjs')) bad.push(path.relative(ROOT, p));
    }
  };
  for (const d of ['tools', 'packages', 'apps']) walk(path.join(ROOT, d));
  assert.deepEqual(bad, []);
});

test('4td: a judge call over the call cap is refused before the model',
  async () => {
    const { dir, log } = world();
    const { claudeAsk } = await import('./lib/claude-ask.mjs');
    const { withUsage } = await import('./lib/usage.mjs');
    await assert.rejects(() => withUsage({ job: 'INT-seat-cost',
      step: 'judge-x', role: 'managing-director' }, () => claudeAsk({
      model: 'claude-sonnet-5-5', task: 'x'.repeat(1_000_000) })),
    /seat spend refused/);
    assert.equal(fs.existsSync(log), false, 'the model was called');
    assert.ok(dir);
  });

function world(uncapped = false) {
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
  // the flag of org/claude-uncapped.json, as a planted file (tests only)
  const flag = path.join(dir, 'uncapped.json');
  fs.writeFileSync(flag, JSON.stringify({
    CLAUDE_UNCAPPED_DURING_BUILD: uncapped }));
  process.env.MF_CLAUDE_UNCAPPED_FILE = flag;
  delete process.env.MF_RUN_BUDGET_USD;
  // a job cap that is never the one that binds
  writeCap(path.join(process.env.MF_JOBS_ROOT, 'internal',
    'INT-seat-cost'), 100);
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
    fs.writeFileSync(task, 'x'.repeat(1_200_000));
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

// Measured (docs/verification/w-s9-picture-tokens.txt, w-s10-calibration):
// a door of 43,320 characters, and calls of 0, 1, 2 and 4 screenshots.
// The per-token constants below are applied to the LIVE door, so a rule
// added to the door never breaks the test; it only moves what it expects.
const MEASURED_DOOR_CHARS = 43_320;
const MEASURED = { 0: 20_316, 1: 21_174, 2: 22_100, 4: 27_973 };
const CHARS_PER_TOKEN_MEASURED = 2.67;
const COLD_USD_PER_TOKEN = 0.0816 / 20_385;
const door = () => assemble('managing-director').text;
/** What the measured calls say a call of this door and n pictures costs
 * in tokens: the measured total, moved by the door's change in length. */
const expectTokens = (n, chars) => MEASURED[n] + Math.round(
  (chars - MEASURED_DOOR_CHARS) / CHARS_PER_TOKEN_MEASURED);

test('4td: the estimate is within 1.5 times of what was measured, on '
  + 'the live door', () => {
  const live = door();
  for (const n of Object.keys(MEASURED)) {
    const want = expectTokens(n, live.length);
    const est = estimateSeatTokens(`Answer with one word.\n${live}`,
      'Reply with the single word OK. Do not describe anything.',
      Number(n));
    assert.ok(est >= want, `${n} pictures: ${est} < ${want}`);
    assert.ok(est <= want * 1.5, `${n} pictures: ${est} > 1.5 * ${want}`);
  }
});

test('4td: the cold cost of a reply is within 1.5 times, on the live '
  + 'door', () => {
  const live = door();
  const want = expectTokens(0, live.length) * COLD_USD_PER_TOKEN;
  const est = estimateSeatUsd('sonnet', `Answer with one word.\n${live}`,
    'Reply with the single word OK.');
  assert.ok(est >= want, `${est} < ${want}`);
  assert.ok(est <= want * 1.5, `${est} > 1.5 * ${want}`);
});

test('4td: the cap holds a reply of the door as measured', () => {
  const measured = 'x'.repeat(MEASURED_DOOR_CHARS);
  assert.equal(seatCostProblem('sonnet', `x\n${measured}`, 'hi', 0.1, 0,
    NOCAP), null);
  assert.equal(seatCostProblem('sonnet', `x\n${measured}`, 'hi',
    undefined, 0, NOCAP), null);
});

test('4nd: with the flag true the seat caps do not apply', async () => {
  const { dir, log } = world(true);
  const task = path.join(dir, 't.md');
  fs.writeFileSync(task, 'x'.repeat(1_200_000)); // far over 0.75
  await call(dir, task);
  assert.equal(fs.existsSync(log), true, 'the model was not called');
  assert.equal(seatCostProblem('sonnet', 'a'.repeat(200_000), 'hi'),
    null);
});

test('4nd: with the flag false the seat caps apply', async () => {
  const { dir, log } = world(false);
  const task = path.join(dir, 't.md');
  fs.writeFileSync(task, 'x'.repeat(800_000));
  await assert.rejects(() => call(dir, task), /seat spend refused/);
  assert.equal(fs.existsSync(log), false);
  assert.match(seatCostProblem('sonnet', 'a'.repeat(600_000), 'hi'),
    /the cap is USD 0.75/);
});

for (const flag of [true, false]) {
  test(`the run budget still refuses with the flag ${flag}`, async () => {
    const { dir, log } = world(flag);
    const task = path.join(dir, 't.md');
    fs.writeFileSync(task, 'hello');
    process.env.MF_RUN_BUDGET_USD = '0.01';
    try {
      await assert.rejects(() => call(dir, task), /run's budget/);
      assert.equal(fs.existsSync(log), false, 'the model was called');
    } finally { delete process.env.MF_RUN_BUDGET_USD; }
  });
}

test('4tz: a warm call of the real door stays under USD 0.25', () => {
  for (const svc of ['website', 'logo-and-identity', 'social-content',
    'seo-geo', 'social-campaigns', 'ugc-photo-video']) {
    const k = assembleRaw('account-manager', undefined, { service: svc });
    const sys = `Answer.\n${k.prefix}`;
    const warm = estimateSeatUsd('sonnet', sys, 'Where is my zip?', 0,
      { prefix: k.prefix, warm: true });
    const cold = estimateSeatUsd('sonnet', sys, 'Where is my zip?', 0,
      { prefix: k.prefix });
    assert.ok(warm < 0.25, `${svc} warm ${warm}`);
    assert.ok(cold < 0.75, `${svc} cold ${cold}`);
  }
});

test('4tz: a warm logo call, with its passages, stays under USD 0.15', () => {
  const task = 'A logo for a neighbourhood bakery in Al Quoz: five routes '
    + 'and the revision rounds.';
  const k = assembleRaw('logo-designer', undefined, { service:
    'logo-and-identity', query: task });
  const sys = `Draft.\n${k.prefix}\n${k.tail}`;
  const warm = estimateSeatUsd('sonnet', sys, task, 0, { prefix: k.prefix,
    warm: true });
  assert.ok(warm < 0.15, `warm logo call ${warm}`);
  assert.ok(k.passages.length > 0);
});

test('4tz: a call with --job files the whole draft in the run', async () => {
  const { dir } = world();
  const task = path.join(dir, 't.md');
  fs.writeFileSync(task, '{"message":"where is my zip?"}');
  await call(dir, task);
  const f = path.join(process.env.MF_JOBS_ROOT, 'internal', 'INT-seat-cost',
    'drafts', 'support-managing-director-r1.md');
  assert.equal(fs.readFileSync(f, 'utf8'), 'ok');
  assert.equal(fs.readFileSync(path.join(dir, 'o.md'), 'utf8'), 'ok');
});

test('4tz: no --job, no filed draft; a record is filed beside it', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'filed-'));
  const env = { MF_JOBS_ROOT: root };
  assert.equal(fileDraft({ step: 's' }, 'text', undefined, env), null);
  const f = fileDraft({ job: 'INT-x', step: 's1' }, 'whole draft',
    { pool: 'done' }, env);
  assert.equal(fs.readFileSync(f, 'utf8'), 'whole draft');
  assert.deepEqual(JSON.parse(fs.readFileSync(`${f}.loop.json`, 'utf8')),
    { pool: 'done' });
  assert.equal(fileDraft({ job: 'INT-x', step: 's1' }, 't', undefined, {}),
    null);
});
