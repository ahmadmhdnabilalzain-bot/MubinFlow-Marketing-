// The live harness (LEDGER 4sm, 4kg): the plan names every owner-held
// row, a live run is refused while the hold stands, --dry files a
// proof for each row through the real door with a stand-in command,
// and no live-run file may reach a model except through the door.
import './lib/order-testkit.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from './live-run.mjs';
import { ownerRows, plan } from './lib/live-run.mjs';
import { run, standIn } from './lib/live-run-exec.mjs';
import { TABLE } from './lib/live-run-table.mjs';
import { fileProblems } from './lib/door-scan.mjs';
import { useSpawn } from './lib/claude-spawn.mjs';
import { jobDir, readUsage } from './lib/usage.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const OPEN = path.join(here, 'fixtures', 'judging-open.json');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'live-test-'));
const pick = (...ids) => ownerRows(root).filter((r) => ids.includes(r.id));
const spendNow = () => fs.readdirSync(path.join(root, 'spend')).join();

test('plan lists every owner-held row, each with its proof', () => {
  const gaps = JSON.parse(fs.readFileSync(path.join(root, 'org',
    'workflow-gaps.json'), 'utf8')).rows;
  const held = gaps.filter((r) => r.blocker === 'owner').map((r) => r.id);
  const rows = plan(root);
  assert.ok(held.length > 0, 'the register holds owner rows');
  assert.equal(rows.length, held.length);
  assert.deepEqual(rows.map((r) => r.id), held);
  assert.deepEqual(Object.keys(TABLE).sort(), [...held].sort());
  for (const r of rows) {
    assert.notEqual(r.kind, 'unmapped', r.id);
    assert.ok(r.proof.length > 10, r.id);
    assert.ok(r.holds.length > 0, `${r.id} is held now`);
    if (r.kind !== 'model') continue;
    for (const c of r.calls) assert.match(c.model, /^claude-/, r.id);
    assert.ok(r.cost.usd > 0, r.id);
  }
});

test('plan prints through the command and files nothing', async () => {
  const lines = [];
  assert.equal(await main(['plan'], (t) => lines.push(t)), 0);
  const held = JSON.parse(fs.readFileSync(path.join(root, 'org',
    'workflow-gaps.json'), 'utf8')).rows.filter((r) =>
    r.blocker === 'owner').map((r) => r.id);
  assert.match(lines[0], new RegExp(`${held.length} owner-held rows`));
  assert.match(lines[0], new RegExp(`${held[0]}[\\s\\S]*${held.at(-1)}`));
  assert.match(lines[0], /creative-director=claude-opus-5-6/);
});

test('run refuses while the hold stands, and runs nothing', async () => {
  const out = tmp();
  const before = spendNow();
  const r = await run(ownerRows(root), { root, out });
  assert.deepEqual(r.filed, []);
  assert.ok(r.refused.some((x) => /^WEB-08: judging is held/.test(x)));
  assert.ok(r.refused.some((x) => /4sm hold stands/.test(x)));
  assert.deepEqual(fs.readdirSync(out), []);
  assert.equal(spendNow(), before);
  const say = [];
  assert.equal(await main(['run', '--row', 'WEB-02', '--out', out],
    (t) => say.push(t)), 2);
  assert.match(say[0], /nothing was run/);
});

test('a row that needs judging names the judging hold',
  () => {
    process.env.MF_JUDGING_HOLD_FILE = path.join(here, 'fixtures',
      'judging-held.json');
    try {
      const [r] = plan(root).filter((x) => x.id === 'WEB-09');
      assert.match(r.holds[0], /judging is held by the owner/);
    } finally { delete process.env.MF_JUDGING_HOLD_FILE; }
  });

test('--dry files a proof through the real door, spending nothing',
  async () => {
    const out = tmp();
    const before = spendNow();
    const root0 = process.env.MF_SPEND_ROOT;
    const ids = ['WEB-02', 'LOGO-AR', 'WEB-17'];
    const r = await run(pick(...ids), { root, out, dry: true });
    assert.deepEqual(r.refused, []);
    assert.deepEqual(fs.readdirSync(out).sort(),
      ids.map((i) => `live-${i}.txt`).sort());
    const chat = fs.readFileSync(path.join(out, 'live-WEB-02.txt'), 'utf8');
    assert.match(chat, /MODE: dry \(stand-in door; no model was called\)/);
    assert.match(chat, /usage line: ok cost=0 /);
    assert.match(chat, /door: agent=client-onboarding packs=0 /);
    assert.match(chat, /delivered=true/);
    const ar = fs.readFileSync(path.join(out, 'live-LOGO-AR.txt'), 'utf8');
    assert.match(ar, /model=claude-opus-5-6/);
    assert.match(fs.readFileSync(path.join(out, 'live-WEB-17.txt'),
      'utf8'), /WAITS FOR: the owner sets the price table/);
    assert.equal(spendNow(), before, 'a dry run leaves no spend line');
    assert.equal(process.env.MF_SPEND_ROOT, root0);
  });

test('a live step with the hold open is one door call and a usage line',
  async () => {
    process.env.MF_JUDGING_HOLD_FILE = OPEN;
    const jobs = tmp();
    process.env.MF_SPEND_ROOT = path.join(jobs, 'spend');
    process.env.MF_WARM_FILE = path.join(jobs, 'warm.json');
    let asked = 0;
    const fake = standIn({ text: 'a draft reply',
      model: 'claude-opus-5-6' });
    useSpawn((...a) => {
      asked += 1;
      return fake(...a);
    });
    try {
      const r = await run(pick('SUP-06'), { root, jobs, out: tmp() });
      assert.deepEqual(r.refused, []);
      const lines = readUsage(jobDir(jobs, 'INT-live-sup-06'));
      assert.equal(asked, 1);
      assert.equal(lines.length, 1);
      assert.equal(lines[0].agent, 'account-manager');
      // no pack of the old pool goes with a call (5dt)
      assert.deepEqual(lines[0].packs ?? [], []);
    } finally {
      useSpawn(null);
      for (const k of ['MF_JUDGING_HOLD_FILE', 'MF_SPEND_ROOT',
        'MF_WARM_FILE']) delete process.env[k];
    }
  });

// A call that goes round the door (a process of its own, a raw fetch
// to a model host, the Claude command outside the gateway) is found.
const AROUND = [/child_process/, /(?<![.\w])fetch\(/, /spawnClaude\(/,
  /runClaude\(/,
  /\bspawn(Sync)?\(|\bexec(File)?(Sync)?\(/, /api\.anthropic\.com/,
  /generativelanguage\.googleapis/, /claude-agent-sdk/];
const code = (t) => t.split('\n').filter((l) => !/^\s*(\/\/|\*)/
  .test(l)).join('\n');
const around = (name, text) => [
  ...AROUND.filter((re) => re.test(code(text))).map((re) =>
    `${name}: ${re}`), ...fileProblems(name, text)];
const own = () => ['tools/live-run.mjs', ...fs.readdirSync(path.join(
  here, 'lib')).filter((n) => /^live-run.*\.mjs$/.test(n)).map((n) =>
  `tools/lib/${n}`)];

test('no live-run file reaches a model except through the door', () => {
  const files = own();
  assert.ok(files.length >= 4, files.join());
  for (const f of files) {
    assert.deepEqual(around(f, fs.readFileSync(path.join(root, f),
      'utf8')), [], f);
  }
  const exec = fs.readFileSync(path.join(root,
    'tools/lib/live-run-exec.mjs'), 'utf8');
  assert.match(exec, /claudeAsk\(/);
});

test('planted: a call round the door fails the scan', () => {
  const bad = [
    'import { spawn } from "node:child_process";\nspawn("claude");',
    'await fetch("https://api.anthropic.com/v1/messages", {});',
    'import { spawnClaude } from "./claude-spawn.mjs";\nspawnClaude([]);',
  ];
  for (const text of bad) {
    assert.ok(around('tools/lib/live-run-x.mjs', text).length > 0, text);
  }
  assert.deepEqual(around('tools/lib/live-run-ok.mjs',
    'await claudeAsk({ model, task });'), []);
});
