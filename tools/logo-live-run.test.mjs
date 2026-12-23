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
// LEDGER 4ta: the order's gates now run every logo gate over the built
// kit. While the kit still lacks what they ask (see
// docs/verification/w-n3-logo-bans.txt, part D), the order stops at its
// kit gates and says which rule: it never delivers a kit that breaks
// one. When the kit passes, this test runs the whole order to the zip.
const run = (out) => spawnSync(process.execPath, ['--import', 'tsx',
  new URL('./logo-live-run.mjs', import.meta.url).pathname, '--dry',
  '--out', out], { encoding: 'utf8' });

test('a logo order runs with no human of ours: a kit, or a ban stop',
  { timeout: 600_000 }, () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-run-'));
    const r = run(out);
    const zip = path.join(out, 'order', 'delivery', 'logo-kit.zip');
    // the order's kit step makes the full kit: signage, the file matrix
    const kit = path.join(out, 'order', 'kit', 'logo');
    for (const d of ['signage', 'eps', 'jpg', 'webp', 'icons', 'notes']) {
      assert.ok(fs.readdirSync(path.join(kit, d)).length > 0,
        `the kit step made no logo/${d}/ files`);
    }
    if (r.status !== 0) {
      const g = JSON.parse(fs.readFileSync(path.join(out, 'order',
        'gates.json'), 'utf8'));
      assert.ok(g.logoBans.length > 0, 'it stopped for another reason:\n'
        + r.stdout + r.stderr);
      assert.ok(g.logoBans.every((f) => /^ban-\d+ /.test(f)));
      assert.ok(!fs.existsSync(zip), 'a kit that breaks a ban is not sent');
      return;
    }
    assert.match(r.stdout, /LIVE RUN COMPLETE/);
    assert.match(r.stdout, /no-marks/);
    assert.match(r.stdout, /pick-locked/);
    assert.ok(fs.statSync(zip).size > 100_000);
  });
