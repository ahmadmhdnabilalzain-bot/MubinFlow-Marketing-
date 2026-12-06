import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import test from 'node:test';

const FILE = 'skills/motion-design/studio-catalogue.md';
const run = () => spawnSync('node', ['--import', 'tsx',
  'tools/gen-studio.mjs', '--check'], { encoding: 'utf8' });

test('the catalogue on disk is what the components generate', () => {
  assert.equal(run().status, 0);
});

test('gen:check fails when the catalogue is stale, and gen repairs it', () => {
  const was = fs.readFileSync(FILE, 'utf8');
  try {
    fs.writeFileSync(FILE, `${was}\nA stray line.\n`);
    const r = run();
    assert.equal(r.status, 1);
    assert.match(r.stderr, /studio catalogue is stale/);
    execFileSync('node', ['--import', 'tsx', 'tools/gen-studio.mjs']);
    assert.equal(fs.readFileSync(FILE, 'utf8'), was);
  } finally {
    fs.writeFileSync(FILE, was);
  }
});
