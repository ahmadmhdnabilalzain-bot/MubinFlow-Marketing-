// A test run starts no real model client (4sm): refused at the start,
// whatever the environment holds, and at every start in the source.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { spawnClaude, useSpawn } from './lib/claude-spawn.mjs';
import { DEAD, REFUSED, heldStart, underTest }
  from './lib/no-live-model.mjs';

const ARGS = ['-p', '--model', 'claude-sonnet-5-6'];

test('under a test runner the real command is refused', () => {
  useSpawn(null);
  assert.equal(underTest(), true);
  const held = { ...process.env };
  process.env.ANTHROPIC_API_KEY = 'made-up';
  // a broken guard must reach no model from here either
  process.env.ANTHROPIC_BASE_URL = DEAD;
  process.env.MF_LIVE_SEARCH = '1';
  try {
    assert.throws(() => spawnClaude(ARGS), { message: REFUSED });
  } finally {
    for (const k of ['ANTHROPIC_API_KEY', 'ANTHROPIC_BASE_URL',
      'MF_LIVE_SEARCH']) {
      delete process.env[k];
      if (held[k] !== undefined) process.env[k] = held[k];
    }
  }
});

test('a stand-in starts, pointed at a dead address', async () => {
  const bin = fs.mkdtempSync(path.join(os.tmpdir(), 'fake-claude-'));
  fs.writeFileSync(path.join(bin, 'claude'),
    '#!/bin/sh\nprintf %s "$ANTHROPIC_BASE_URL"\n', { mode: 0o755 });
  const was = process.env.PATH;
  process.env.PATH = `${bin}${path.delimiter}${was}`;
  try {
    const p = spawnClaude(ARGS);
    let out = '';
    p.stdout.on('data', (d) => { out += d; });
    await new Promise((done) => p.on('close', done));
    assert.equal(out, DEAD);
  } finally {
    process.env.PATH = was;
    fs.rmSync(bin, { recursive: true, force: true });
  }
});

test('the client is told to start nothing', () => {
  const held = heldStart(undefined, {});
  assert.throws(() => held.spawnClaudeCodeProcess(), { message: REFUSED });
  assert.equal(held.env.ANTHROPIC_BASE_URL, DEAD);
});

test('every source that starts a client holds its start', () => {
  const files = execFileSync('git', ['ls-files', 'tools/*.mjs',
    'packages/*/src/*.ts', 'apps/*/src/*.ts', 'apps/*/app/*.ts'],
  { encoding: 'utf8' }).split('\n')
    .filter((f) => f && !/\.test\.|^tools\/fixtures\//.test(f));
  const read = (f) => fs.readFileSync(f, 'utf8');
  const imported = new RegExp('import\\s*\\{[^}]*\\bquery\\b[^}]*\\}'
    + '\\s*from\\s*"@anthropic-ai/claude-agent-sdk"');
  const sdk = files.filter((f) => imported.test(read(f)));
  assert.ok(sdk.length >= 4, sdk.join());
  for (const f of sdk) assert.match(read(f), /\.\.\.heldStart\(/, f);
  const direct = new RegExp('^[^/*\\n]*\\b(spawn|execFile|exec)(Sync)?'
    + '\\(\\s*["\']claude["\'][,)]', 'm');
  const spawns = files.filter((f) => direct.test(read(f))
    && !/claude-spawn|outside-tools/.test(f));
  assert.deepEqual(spawns, []);
});
