// The reading of a comment, the lessons, the filing and the campaign
// directions, on fakes. The cases run under tsx in a child, because the
// lesson store imports the contract's TypeScript.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

const root = new URL('..', import.meta.url).pathname;

function passes(file) {
  // set, even to '', it makes the child exit 0 whatever its cases do
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ['--import', 'tsx', '--test', file],
    { cwd: root, encoding: 'utf8', env });
  assert.equal(r.status, 0, `${r.stdout}\n${r.stderr}`);
}

test('a comment is read, kept and learnt from', () =>
  passes('tools/lib/comment-reading-cases.mjs'));
test('a broken wish is refused at the doors, before any seat', () =>
  passes('tools/lib/comment-door-cases.mjs'));
