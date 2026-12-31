import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { markPool } from './lib/logo-routes.mjs';
import { cafeSheet } from './lib/logo-fixture.mjs';
import { makers, orderStore } from './lib/logo-run.mjs';
import { arabicFaults, filesUnder, kitFileFaults } from './lib/logo-open.mjs';

// The whole logo order, intake to zip, on stand-in agents (no paid
// call): the real order job, makers, kit, gates, approval and zip. A
// kit that stops at a ban is a failure here: the order must deliver,
// and every file of the delivered kit is opened and measured.
// One order is run; both cases below read it.
let done;
const run = () => done ??= (() => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-run-'));
  return { out, ...spawnSync(process.execPath, ['--import', 'tsx',
    new URL('./logo-live-run.mjs', import.meta.url).pathname, '--dry',
    '--out', out], { encoding: 'utf8',
    // as run by hand: without the test runner's preloaded stand-ins
    env: { ...process.env, NODE_OPTIONS: '' } }) };
})();

const REQUIRED = ['logo/favicon.svg', 'logo/app-icon.svg',
  'logo/og-image.png', 'logo/mark-only.svg', 'logo/kit.json',
  'logo/wordmark-en.svg', 'logo/wordmark-ar.svg', 'logo/stacked-en.svg',
  'logo/stacked-ar.svg', 'logo/stacked-ar-1024.png',
  'logo/svg/zaytoon-cafe-arabic-colour.svg',
  'logo/svg/zaytoon-cafe-bilingual-colour.svg',
  'logo/icons/favicon.ico', 'logo/app/ios/AppIcon-1024.png',
  'signature/email-signature-1.html',
  'print/card-1-back-ar.pdf', 'stamp/stamp-round-blue.svg',
  'social/avatar.svg', 'social/avatar-round.svg'];

test('a logo order runs with no human of ours and delivers a whole kit',
  { timeout: 600_000 }, async () => {
    const r = run(), out = r.out;
    const order = path.join(out, 'order');
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /LIVE RUN COMPLETE/);
    assert.match(r.stdout, /no-third-set/);
    assert.match(r.stdout, /pick-locked/);
    const gates = JSON.parse(fs.readFileSync(path.join(order,
      'gates.json'), 'utf8'));
    assert.deepEqual(gates.logoBans, []);
    const files = filesUnder(path.join(order, 'kit'));
    const have = new Set(files.map((f) => f.path));
    assert.deepEqual(REQUIRED.filter((p) => !have.has(p)), []);
    assert.deepEqual(await kitFileFaults(files), []);
    assert.deepEqual(await arabicFaults(files, 'zaytoon-cafe',
      cafeSheet().tradeName.ar, { drawn: true }), []);
    const zip = path.join(order, 'delivery', 'logo-kit.zip');
    const sent = JSON.parse(fs.readFileSync(path.join(order, 'delivery',
      'listing.json'), 'utf8')).files;
    const size = new Map(sent.map((f) => [f.path, f.bytes]));
    assert.deepEqual(files.filter((f) => size.get(f.path)
      !== f.bytes.length).map((f) => f.path), []);
    const unzip = spawnSync('unzip', ['-tqq', zip], { encoding: 'utf8' });
    assert.equal(unzip.status, 0, unzip.stdout + unzip.stderr);
  });

// LEDGER 4ta: the order's own gate step runs the bans over the built
// kit. A kit that breaks one stops the order and names the rule. It
// spoils the order above, so it comes last.
test('the order gate step refuses a kit that breaks a ban',
  { timeout: 600_000 }, async () => {
    const dir = path.join(run().out, 'order');
    const readBack = async () => cafeSheet().tradeName.en;
    const step = makers({ st: orderStore(dir), readBack });
    const whole = await step.gates('L1', 'L1');
    assert.equal(whole.ok, true, whole.message);
    fs.rmSync(path.join(dir, 'kit', 'logo', 'favicon.svg'));
    const r = await step.gates('L1', 'L1');
    assert.equal(r.ok, false);
    assert.match(r.message, /logo bans \(4ta\): ban-146 missing/);
  });
