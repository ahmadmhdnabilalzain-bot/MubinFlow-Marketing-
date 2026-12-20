// A social order is paid only by a verified Stripe event (4re, 4qx);
// each planted fault must be refused. The verify path is TypeScript, so
// the cases run in a child under tsx (the plain suite command has no
// loader) and answer as JSON.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-order-pay-cases.mjs'], { cwd: root,
  encoding: 'utf8' });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => {
  assert.equal(r.status, 0, r.stderr);
});
test('a signed event for the order pays it', () => {
  assert.equal(got.signed, true);
});
test('planted: a wrong secret is refused', () => {
  assert.equal(got.wrongSecret, false);
});
test('planted: a body changed after signing is refused', () => {
  assert.equal(got.changedBody, false);
});
test('planted: no signature, or an old one, is refused', () => {
  assert.equal(got.noSignature, false);
  assert.equal(got.stale, false);
});
test('planted: another client or order cannot pay this one', () => {
  assert.equal(got.otherClient, false);
  assert.equal(got.otherOrder, false);
});
