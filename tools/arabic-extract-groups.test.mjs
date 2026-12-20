// The client Arabic groups taken from code (social lines, ads and
// scheduling messages) equal what the code says; the code is not moved.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('4vq: the extracted groups are the ones the code holds', () => {
  const r = spawnSync('node', ['tools/arabic-extract-groups.mjs',
    '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, `run node tools/arabic-extract-groups.mjs\n${
    r.stdout}${r.stderr}`);
});
