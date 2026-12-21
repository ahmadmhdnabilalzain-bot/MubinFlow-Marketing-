// The alpha step of a reel's motion (LEDGER 4vy, parity unit
// pu-alpha-prores, closes t29b): `alpha: true` still delivers the
// motion alone as a WebM with alpha; `alpha: "prores"` delivers a
// ProRes 4444 MOV an editor can lay over footage. The step refuses
// every other value in words, and the writer is told both. A real
// render of each is probed with ffprobe. Fails when the order cannot
// place ProRes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/alpha-prores-cases.mjs'], { cwd: root, encoding: 'utf8',
  timeout: 600_000 });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('the writer is told the ProRes choice', () => {
  assert.equal(got.told, true);
});
test('true and "prores" pass; any other value is refused in words', () => {
  assert.equal(got.refusals.yes, undefined);
  assert.equal(got.refusals.prores, undefined);
  for (const k of ['bad', 'proto', 'off']) {
    assert.match(got.refusals[k], /alpha is true .*"prores"/, k);
  }
});
test('"prores" writes a .mov that keeps its alpha channel', () => {
  const x = got.prores;
  assert.equal(x.ok, true, x.message);
  assert.deepEqual(x.files, ['p-alpha.mov']);
  assert.equal(x.kind, 'prores-4444');
  assert.equal(x.stream.codec_name, 'prores');
  assert.match(x.stream.pix_fmt, /^yuva/);
});
test('true is unchanged: a WebM, VP9, with alpha', () => {
  const x = got.webm;
  assert.equal(x.ok, true, x.message);
  assert.deepEqual(x.files, ['w-alpha.webm']);
  assert.equal(x.kind, 'webm-vp9');
  assert.equal(x.stream.codec_name, 'vp9');
});
