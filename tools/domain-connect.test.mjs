process.env.MF_USAGE_SERVICE ??= 'website';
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

test('screens lists a real-screenshot rule and every provider', () => {
  const r = run('screens');
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Do not invent or generate screens/);
  for (const p of ['cloudflare', 'godaddy', 'tasjeel', 'aeserver']) {
    assert.match(r.stdout, new RegExp(`\\(${p}\\)`));
  }
});

test('guide for a provider with none says "guide needed"', () => {
  const r = run('guide', 'du', 'example.ae', '--ip', '192.0.2.1',
    '--cname', 'h.example.test');
  assert.equal(r.status, 0);
  assert.match(r.stdout, /guide needed for du/);
});

test('guide in Arabic is right to left with the exact values', () => {
  const r = run('guide', 'godaddy', 'example.ae', '--ip', '192.0.2.1',
    '--cname', 'h.example.test', '--lang', 'ar');
  assert.match(r.stdout, /dir="rtl"/);
  assert.match(r.stdout, /192\.0\.2\.1/);
  assert.match(r.stdout, /h\.example\.test/);
});

test('the checked-in screens manifest is the one the code makes', () => {
  const file = fs.readFileSync(
    `${root}lab/w-domain-connect/screens-needed.md`, 'utf8');
  assert.equal(file.trim(), run('screens').stdout.trim());
});
