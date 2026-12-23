// No test process can reach a paid model or provider: the command door
// and the request door both refuse, and a test's own stand-ins pass.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inTest, ownStandIn } from './lib/test-guard.mjs';
import { spawnClaude } from './lib/claude-spawn.mjs';

const fake = (dir) => fs.writeFileSync(path.join(dir, 'claude'),
  '#!/bin/sh\nexit 0\n', { mode: 0o755 });

test('this is a test process', () => assert.ok(inTest()));

test('a command not made by the test is never started', () => {
  const found = fs.mkdtempSync(path.join(os.tmpdir(), 'bin-'));
  fake(found);
  const was = { PATH: process.env.PATH, TMPDIR: process.env.TMPDIR };
  process.env.TMPDIR = fs.mkdtempSync(path.join(os.tmpdir(), 'other-'));
  process.env.PATH = found;
  try {
    assert.equal(ownStandIn('claude'), false);
    assert.throws(() => spawnClaude([]), /blocked in tests/);
  } finally {
    Object.assign(process.env, was);
    if (was.TMPDIR === undefined) delete process.env.TMPDIR;
  }
});

test('a stand-in the test wrote is its own', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'own-bin-'));
  fake(dir);
  assert.equal(ownStandIn('claude', { PATH: dir }), true);
});

test('the request door and the SDK sites ask the same question', () => {
  const src = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url),
    'utf8');
  assert.match(src('tools/lib/usage.mjs'),
    /inTest\(\) && globalThis\.fetch === PLATFORM_FETCH\) fail\(BLOCKED\)/);
  for (const f of ['runner/src/sdk-session', 'runner/src/sorter',
    'runner/src/council-member', 'intake-reader/src/sdk-see']) {
    assert.match(src(`packages/${f}.ts`), /blocked-in-tests/, f);
  }
});
