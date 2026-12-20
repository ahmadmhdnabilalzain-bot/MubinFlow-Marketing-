import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

// The whole logo order, intake to zip, on stand-in agents (no paid
// call): the real order job, makers, kit, gates, approval and zip.
test('a logo order runs end to end with no human on our side',
  { timeout: 600_000 }, () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-run-'));
    const r = spawnSync(process.execPath, ['--import', 'tsx',
      new URL('./logo-live-run.mjs', import.meta.url).pathname, '--dry',
      '--out', out], { encoding: 'utf8' });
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
