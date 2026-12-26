// W-AD-SCRIPTS free proof: the social script step on fakes. The three
// good scripts pass with no repair; a planted bad script goes back to
// the writer, with its rule named, and passes after one repair; a
// script the writer never fixes ends that piece, not the order. The
// cases run under tsx in a child (the step imports TypeScript).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/ad-script-step-cases.mjs'], { cwd: root, encoding: 'utf8' });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('cafe, clinic, product, explainer and launch pass the step unrepaired',
  () => {
  assert.deepEqual(got.good, { ok: true, pieces: 5, repairs: 0 });
});
test('each planted bad script is sent back with its rule, then passes',
  () => {
    assert.equal(got.planted.length, 22);
    for (const p of got.planted) {
      assert.equal(p.repairs, 1, p.rule);
      assert.equal(p.named, true, p.rule);
      assert.equal(p.ok, true, p.rule);
    }
  });
test('a script the writer never fixes stops that piece', () => {
  assert.equal(got.stuck.ok, false);
  assert.equal(got.stuck.repairs, 2);
  assert.match(got.stuck.message, /script: missing-field/);
});
test('a piece that names a shape must carry its script (4: required)',
  () => {
    assert.deepEqual(got.required.missing, { ok: true, repairs: 1,
      named: true });
    assert.deepEqual(got.required.mismatch, { ok: true, repairs: 1 });
    assert.deepEqual(got.required.noShape, { ok: true, repairs: 0 });
  });
