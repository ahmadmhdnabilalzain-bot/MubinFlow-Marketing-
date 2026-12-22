// The reading of a comment, the lessons, the filing and the campaign
// directions, on fakes. The cases run under tsx in a child, because the
// lesson store imports the contract's TypeScript.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

const root = new URL('..', import.meta.url).pathname;

test('a comment is read, kept and learnt from', () => {
  const r = spawnSync(process.execPath, ['--import', 'tsx', '--test',
    'tools/lib/comment-reading-cases.mjs'], { cwd: root,
    encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: '' } });
  assert.equal(r.status, 0, `${r.stdout}\n${r.stderr}`);
});
