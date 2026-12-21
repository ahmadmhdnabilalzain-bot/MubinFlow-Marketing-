// A `--stub` run of a live script makes no model call (follow-ups 6,
// item 3). The Claude command is a fake that records any start: after
// the run the record must be empty. Each script is run as a process.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { guardStub } from './lib/stub-guard.mjs';
import { spawnClaude } from './lib/claude-spawn.mjs';

const SCRIPTS = ['web-assemble-live', 'web-capc-wire-live',
  'web-reach-stage-live', 'web-adapters-live'];

function fakeClaude() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'stub-claude-'));
  const log = path.join(root, 'calls.log');
  fs.writeFileSync(path.join(root, 'claude'),
    `#!/bin/sh\necho "$@" >> "${log}"\nexit 1\n`, { mode: 0o755 });
  return { root, log };
}

for (const name of SCRIPTS) {
  test(`${name} --stub never starts the model`, { timeout: 280000 },
  () => {
    const fake = fakeClaude();
    const out = path.join(fake.root, 'out');
    const r = spawnSync(process.execPath, ['--import', 'tsx',
      `tools/${name}.mjs`, out, '--stub'], { encoding: 'utf8',
      env: { ...process.env, PATH: `${fake.root}:${process.env.PATH}` } });
    assert.equal(fs.existsSync(fake.log), false,
      `the model was started: ${fs.existsSync(fake.log)
        ? fs.readFileSync(fake.log, 'utf8').slice(0, 200) : ''}`);
    assert.equal(r.status, 0, (r.stderr || r.stdout).slice(-400));
  });
}

test('a stub run that tries to start the model throws', () => {
  guardStub(true);
  assert.throws(() => spawnClaude(['-p', 'x']), /--stub run reached/);
});
