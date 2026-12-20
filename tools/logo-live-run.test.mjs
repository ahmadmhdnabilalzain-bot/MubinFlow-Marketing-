import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { markPool } from './lib/logo-routes.mjs';
import { cafeSheet } from './lib/logo-fixture.mjs';

// The whole logo order, intake to zip, on stand-in agents (no paid
// call): the real order job, makers, kit, gates, approval and zip.
// LEDGER 4ta: the route maker offers no banned cliché. While the
// kit-ready library holds fewer clean marks than a set needs (five, in
// four families), the order stops at its routes with a clear reason;
// the full run comes back by itself when the pool is big enough.
const POOL = markPool([], cafeSheet().sector);
const run = (out) => spawnSync(process.execPath, ['--import', 'tsx',
  new URL('./logo-live-run.mjs', import.meta.url).pathname, '--dry',
  '--out', out], { encoding: 'utf8' });

test('a logo order runs end to end with no human on our side',
  { timeout: 600_000 }, () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-run-'));
    const r = run(out);
    if (!POOL.enough) {
      assert.notEqual(r.status, 0, 'the order must stop, not go on');
      assert.match(r.stdout + r.stderr, /expected pick, got routes/);
      assert.ok(!fs.existsSync(path.join(out, 'order', 'delivery')));
      return;
    }
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /LIVE RUN COMPLETE/);
    assert.match(r.stdout, /no-third-set/);
    assert.match(r.stdout, /the second set of five/);
    assert.match(r.stdout, /forged call-back: .*bad-signature/);
    assert.match(r.stdout, /signed Stripe test event: .*"paid":true/);
    assert.match(r.stdout, /pick-locked/);
    const zip = path.join(out, 'order', 'delivery', 'logo-kit.zip');
    assert.ok(fs.statSync(zip).size > 100_000);
  });
