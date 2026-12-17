// The demo sign-in of capture.mjs and visual-probe.mjs is for our own
// app on this machine: a remote address is refused before any request.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const run = (tool, args) => spawnSync('node', ['--import', 'tsx',
  `tools/${tool}`, ...args], { encoding: 'utf8', timeout: 120000 });

test('capture.mjs refuses --demo-signin on a remote site', () => {
  const r = run('capture.mjs', ['https://example.com', '--local',
    '--demo-signin', 'owner', '--phone-only']);
  assert.notEqual(r.status, 0);
  assert.match(r.stdout + r.stderr, /this machine's own app/);
});

test('visual-probe.mjs refuses --demo-signin on a remote site', () => {
  const r = run('visual-probe.mjs', ['https://example.com', '--local',
    '--demo-signin', 'owner', '--out', '/tmp/demo-signin-probe']);
  assert.match(r.stdout + r.stderr, /this machine's own app/);
});
