// Our own social order, opened by its intake and run to delivery on
// stand-ins (nothing spent): four named pieces one at a time, one
// comment, one changed script, no payment or publisher needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { brandFrom } from './lib/social-own-order.mjs';

const root = new URL('..', import.meta.url).pathname;

test('the brand comes from the signed colours', () => {
  const got = brandFrom('N', [{ hex: '232B36' }, { hex: 'F4F6F8' },
    { hex: '10151C' }, { hex: 'F7C948' }]);
  assert.deepEqual(got.colours, { ground: '#10151C', ink: '#F4F6F8',
    accent: '#F7C948' });
});

test('the order runs from intake to delivery on stand-ins', () => {
  const r = spawnSync(process.execPath, ['--import', 'tsx',
    'tools/social-order-rehearsal.mjs'], { cwd: root, encoding: 'utf8',
    timeout: 280_000 });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /p2 carousel approved, 8 file/);
  assert.match(r.stdout, /voice line now: One team, and you approve it/);
  assert.match(r.stdout, /stops with "review held \(4ts\)"/);
});

test('planted: the real run spends nothing unless told to', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'run-'));
  const run = (...a) => spawnSync(process.execPath, ['--import', 'tsx',
    'tools/social-order-run.mjs', ...a], { cwd: root, encoding: 'utf8',
    env: { ...process.env, MARKETING_SOCIAL_DIR: home }, timeout: 200_000 });
  assert.equal(run('next').status, 2);
  assert.equal(run('comment', 'p1').status, 2);
  assert.match(run('status').stdout, /no piece made yet/);
});
