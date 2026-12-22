// LEDGER 4ta: the logo order's own gate step runs the bans over the built
// kit. A kit that breaks one stops the order and names the rule.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { makers, orderStore } from './lib/logo-run.mjs';

const RUN = new URL('./logo-live-run.mjs', import.meta.url).pathname;

test('the order gate step refuses a kit that breaks a ban',
  { timeout: 600_000 }, async () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-ban-order-'));
    // a whole stand-in order, then its kit is spoiled (no paid call)
    spawnSync(process.execPath, ['--import', 'tsx', RUN, '--dry', '--out',
      out], { encoding: 'utf8' });
    const dir = path.join(out, 'order');
    fs.rmSync(path.join(dir, 'kit', 'logo', 'notes'), { recursive: true });
    fs.rmSync(path.join(dir, 'kit', 'logo', 'signage'), { recursive: true });
    const step = makers({ st: orderStore(dir), readBack: async () => ({}) });
    const r = await step.gates('L1', 'L1');
    assert.equal(r.ok, false);
    assert.match(r.message, /logo bans \(4ta\): ban-\d+ /);
  });
