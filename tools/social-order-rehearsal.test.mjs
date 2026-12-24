// Our own social order, opened by its intake and run to delivery on
// stand-ins (nothing spent): three named pieces one at a time, one
// comment, one changed script, no payment or publisher needed.
import './lib/own-site-fixture.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import './lib/ts-load.mjs';
const { brandFrom, openOwnOrder } = await import(
  './lib/social-own-order.mjs');
const { briefWithBrand } = await import('./lib/social-order-wiring.mjs');

const root = new URL('..', import.meta.url).pathname;

test('the brand comes from the signed colours', () => {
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
  await openOwnOrder(records, ['en']);
  const { brief } = await records.get('social-facts',
    'mubinflow-social-1/mubinflow-social-1');
  assert.match(brief.offer, /MubinFlow - Insurance Brokers covers everything/);
  assert.ok(brief.claimRules.length > 0);
  assert.ok(!brief.mustNotSay.some((x) => /^Footer lines/.test(x)));
  assert.equal((await briefWithBrand(records, 'mubinflow-social-1',
    'mubinflow-social-1', brief)).brandColours.accent, '#F7C948');
});

test('the order runs from intake to delivery on stand-ins', () => {
  const r = spawnSync(process.execPath, ['--import', 'tsx',
    'tools/social-order-rehearsal.mjs'], { cwd: root, encoding: 'utf8',
    timeout: 280_000 });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  // our own brief names no language: English alone (4yz)
  assert.match(r.stdout, /p1 carousel approved, 4 file/);
  // the client reads the strategy with the first piece (5cm)
  assert.match(r.stdout, /p1 says why to the client: We show one day/);
  assert.doesNotMatch(r.stdout, /-ar[.-]/);
  assert.match(r.stdout, /voice line now: One team, and you approve it/);
  assert.match(r.stdout, /stops with "review held \(4ts\)"/);
});

test('planted: a second real run at the same time spends nothing', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'run-'));
  fs.mkdirSync(path.join(home, 'work'));
  fs.writeFileSync(path.join(home, 'work', 'next.lock'), 'held');
  const r = spawnSync(process.execPath, ['--import', 'tsx',
    'tools/social-order-run.mjs', 'next', '--spend'], { cwd: root,
    encoding: 'utf8', env: { ...process.env, MARKETING_SOCIAL_DIR: home,
      MARKETING_SOCIAL_MODEL: 'stand-in' }, timeout: 200_000 });
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.match(r.stderr, /already running/);
});

test('planted: the real run spends nothing unless told to', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'run-'));
  const run = (...a) => spawnSync(process.execPath, ['--import', 'tsx',
    'tools/social-order-run.mjs', ...a, '--languages', 'en'], { cwd: root,
        encoding: 'utf8',
    env: { ...process.env, MARKETING_SOCIAL_DIR: home }, timeout: 200_000 });
  assert.equal(run('next').status, 2);
  assert.equal(run('comment', 'p1').status, 2);
  assert.match(run('status').stdout, /no piece made yet/);
});
