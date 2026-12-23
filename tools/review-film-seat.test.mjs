// W-REVIEW film: a film sent back by the senior seat that fails its
// first make goes back to the writer, like the first make (madeFilm).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/review-film-cases.mjs'], { cwd: root, encoding: 'utf8',
  timeout: 900_000 });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('a reworked film that fails its first make is repaired, not kept '
  + 'as an error on the piece', () => {
  const x = got.senior;
  assert.equal(x.failed, 1);
  assert.equal(x.ok, true);
  assert.equal(x.error, undefined);
  assert.match(x.file, /\.mp4$/);
  assert.equal(x.repairs.length, 2);
});
test('a repaired film that fails its first make is repaired again, '
  + 'not kept as an error', () => {
  const x = got.repair;
  assert.equal(x.failed, 1);
  assert.equal(x.error, undefined);
  assert.match(x.file, /\.mp4$/);
  assert.equal(x.repairs, 2);
});
test('a revised film that fails its first make is repaired, not kept '
  + 'as an error', () => {
  const x = got.revise;
  assert.equal(x.failed, 1);
  assert.equal(x.error, undefined);
  assert.match(x.file, /\.mp4$/);
  assert.equal(x.repairs, 1);
});
