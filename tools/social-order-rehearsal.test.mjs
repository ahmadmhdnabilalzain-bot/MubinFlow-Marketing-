// A social order, opened from its folder and run to delivery on
// stand-ins (nothing spent): three named pieces one at a time, one
// comment, one changed script, no payment or publisher needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import './lib/ts-load.mjs';
const { brandFrom } = await import('./lib/social-order-folder.mjs');
const { madeSocialOrder, openMadeSocial } = await import(
  './lib/made-social.mjs');
const { briefWithBrand } = await import('./lib/social-order-wiring.mjs');

const root = new URL('..', import.meta.url).pathname;

test('the brand comes from the colours of the order', () => {
  const got = brandFrom('N', [{ hex: '232B36' }, { hex: 'F4F6F8' },
    { hex: '10151C' }, { hex: 'F7C948' }]);
  assert.deepEqual(got.colours, { ground: '#10151C', ink: '#F4F6F8',
    accent: '#F7C948' });
});

test('the writer is told the colours, the offer and the rules', async () => {
  const { fileRecords } = await import(
    '../packages/worker-service/src/records.ts');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'brief-'));
  const records = fileRecords(dir);
  const made = await openMadeSocial(records, ['en']);
  const { brief } = await records.get('social-facts', made.key);
  assert.match(brief.offer, /stock and bookings/);
  assert.ok(brief.claimRules.some((x) => /app store/.test(x)));
  assert.equal((await briefWithBrand(records, made.client, made.id,
    brief)).brandColours.accent, '#C58B3C');
});

test('the order runs from intake to delivery on stand-ins', () => {
  const r = spawnSync(process.execPath, ['--import', 'tsx',
    'tools/social-order-rehearsal.mjs', '--order', madeSocialOrder().dir],
  { cwd: root, encoding: 'utf8',
    timeout: 280_000 });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  // no language is asked of the rehearsal: English alone (4yz)
  // the package's month: a carousel among its twelve pieces, all approved
  assert.match(r.stdout, /p4 carousel approved, 4 file/);
  assert.match(r.stdout, /delivered piece p12 /);
  assert.doesNotMatch(r.stdout, /-ar[.-]/);
  assert.match(r.stdout, /voice line now: One team, and you approve it/);
  assert.match(r.stdout, /stops with "review held \(4ts\)"/);
});

test('planted: a second real run at the same time spends nothing', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'run-'));
  fs.mkdirSync(path.join(home, 'work'));
  fs.writeFileSync(path.join(home, 'work', 'next.lock'), 'held');
  const r = spawnSync(process.execPath, ['--import', 'tsx',
    'tools/social-order-run.mjs', '--order', madeSocialOrder().dir, 'next',
    '--spend'], { cwd: root,
    encoding: 'utf8', timeout: 200_000,
    env: { ...process.env, MARKETING_SOCIAL_DIR: home } });
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.match(r.stderr, /already running/);
});

test('planted: the real run spends nothing unless told to', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'run-'));
  const run = (...a) => spawnSync(process.execPath, ['--import', 'tsx',
    'tools/social-order-run.mjs', '--order', madeSocialOrder().dir, ...a,
    '--languages', 'en'], { cwd: root,
        encoding: 'utf8',
    env: { ...process.env, MARKETING_SOCIAL_DIR: home }, timeout: 200_000 });
  assert.equal(run('next').status, 2);
  assert.equal(run('comment', 'p1').status, 2);
  assert.match(run('status').stdout, /no piece made yet/);
});
