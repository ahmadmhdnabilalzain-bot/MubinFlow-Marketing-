// The command line of tools/domain-connect.mjs (LEDGER 4mb): it is
// read-only, and a wrong call is refused before any network is used.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const run = (...a) => spawnSync(process.execPath, ['--no-warnings',
  'tools/domain-connect.mjs', ...a], { cwd: root, encoding: 'utf8' });

test('no arguments: a usage line and exit code 2', () => {
  const r = run();
  assert.equal(r.status, 2);
  assert.match(r.stderr, /usage: domain-connect/);
});

test('an unknown command is refused', () => {
  const r = run('transfer', 'example.ae');
  assert.equal(r.status, 2);
});

test('link without the host records is refused', () => {
  const r = run('link', 'example.ae', '--ip', '192.0.2.1');
  assert.equal(r.status, 2);
});

test('the command line has no write path to any provider', () => {
  const src = fs.readFileSync(
    `${root}packages/domain-connect/src/cli.ts`, 'utf8');
  assert.doesNotMatch(src, /method: "(POST|PUT|PATCH|DELETE)"/);
  assert.doesNotMatch(src, /marketingRecordChange|marketingAuthorise/);
});
