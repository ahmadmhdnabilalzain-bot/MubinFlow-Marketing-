// The dependency audit gate: CI runs `pnpm audit --audit-level=high`;
// anything it is told to pass is in the checked-in allow list with a
// reason, and nothing else is. The list holds only advisory ids.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url),
  'utf8');
const pkg = JSON.parse(read('package.json'));
const list = JSON.parse(read('tools/audit-allow.json')).allow;
const Q = '[2-9cfghjmpqrvwx]{4}';
const ID = new RegExp(`^GHSA-${Q}-${Q}-${Q}$`);

test('CI fails the build on a high or critical finding', () => {
  const ci = read('.github/workflows/check.yml');
  assert.match(ci, /run: pnpm audit --audit-level=high\s*$/m);
  assert.doesNotMatch(ci, /audit[^\n]*(continue-on-error|\|\| true)/);
  assert.doesNotMatch(ci, /continue-on-error:\s*true/);
});

test('the allow list holds only advisory ids, each with a reason', () => {
  for (const e of list) {
    assert.match(e.id, ID, `not an advisory id: ${e.id}`);
    assert.ok(String(e.reason ?? '').trim().length >= 20,
      `${e.id} needs a reason`);
  }
  assert.equal(new Set(list.map((e) => e.id)).size, list.length);
});

test('what the audit ignores is exactly the allow list', () => {
  const ignored = pkg.pnpm?.auditConfig?.ignoreGhsas ?? [];
  assert.deepEqual([...ignored].sort(), list.map((e) => e.id).sort());
});

test('the fixes for the findings of the last run stay in place', () => {
  const o = pkg.pnpm?.overrides ?? {};
  assert.ok(o['image-size@<2.0.3'], 'image-size');
  assert.ok(o['sharp@<0.35.5'], 'sharp');
  assert.ok(o['tar@<8.0.2'], 'tar');
});
