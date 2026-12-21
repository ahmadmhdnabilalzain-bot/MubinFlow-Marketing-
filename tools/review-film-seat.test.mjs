// W-REVIEW film: a film sent back by the senior seat that fails its
// first make goes back to the writer, like the first make (madeFilm).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/review-film-cases.mjs'], { cwd: root, encoding: 'utf8' });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('a reworked film that fails its first make is repaired, not kept '
  + 'as an error on the piece', () => {
  assert.equal(got.failed, 1);
  assert.equal(got.ok, true);
  assert.equal(got.error, undefined);
  assert.match(got.file, /\.mp4$/);
  assert.equal(got.repairs.length, 2);
});
