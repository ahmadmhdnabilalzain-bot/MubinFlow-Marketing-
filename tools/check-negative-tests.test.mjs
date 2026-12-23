// The list of negative-only tests is right, and the ten that guard
// money, consent or another client's data stay off it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { negativeOnly } from './lib/negative-tests.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const names = (src) => negativeOnly(src).map((t) => t.name);

test('planted: every kind of absence-only test is listed', () => {
  const src = [
    'it("a", () => { expect(x).not.toContain("b"); });',
    'it("b", () => { expect(x.includes("b")).toBe(false); });',
    'test("c", () => { assert.doesNotMatch(x, /b/); });',
    'test("d", () => { assert.ok(!x.includes("b")); });',
    'it.each([1])("e", (n) => { assert.notEqual(n, 2); });'].join('\n');
  assert.deepEqual(names(src), ['a', 'b', 'c', 'd', 'e']);
});

test('planted: an empty answer says only that nothing is there', () => {
  const src = [
    'it("a", () => { expect(x).toEqual([]); });',
    'it("b", () => { expect(x).toStrictEqual([ ]); });',
    'it("c", () => { expect(x).toBeUndefined(); });',
    'it("d", () => { expect(x).toHaveLength(0); });',
    'test("e", () => { assert.deepEqual(x, []); });',
    'test("f", () => { assert.deepStrictEqual(x, []); });'].join('\n');
  assert.deepEqual(names(src), ['a', 'b', 'c', 'd', 'e', 'f']);
  const kept = [
    'it("a", () => { expect(x).toEqual([1]); });',
    'it("b", () => { expect(x).toHaveLength(2); });',
    'test("c", () => { assert.deepEqual(x, ["a"]); });'].join('\n');
  assert.deepEqual(names(kept), []);
});

test('planted: a test that also shows what happened is not', () => {
  const src = [
    'it("a", () => { expect(x).toBe(1); expect(x).not.toBe(2); });',
    'it("b", async () => { await expect(f()).rejects.toThrow(); });',
    'test("c", () => { assert.equal(x, 1); assert.ok(!y); });',
    'it("d", () => { expectRefusal(x); expect(x).not.toBe(2); });'];
  assert.deepEqual(names(src.join('\n')), []);
});

const MENDED = [
  ['packages/contract/tests/marketing-product-billing.test.ts',
    'refuses a refund list on a charge'],
  ['packages/host-prod/tests/schedule-doors.test.ts',
    'an ads (paid-social) payment does not start any scheduling'],
  ['packages/marketing/tests/marketing/services/t9-intake.test.ts',
    "reads only its own client's entries"],
  ['packages/marketing/tests/marketing/services/billing-more.test.ts',
    'takes no card number, expiry or code in its inputs'],
  ['packages/client-api/tests/api.test.ts',
    'a seat can take no client from the input'],
  ['packages/engine/tests/marketing/gates-website-order.test.ts',
    "starts the intake's own steps with no payment"],
  ['apps/web/tests/client-home-ads-link.test.tsx',
    'shows no link to a client without the ads service'],
  ['apps/web/tests/chat-people-limits.test.ts',
    'reach no money stop: the model client is given no budget'],
  ['tools/card-path.test.mjs', 'payment comes before any card call'],
  ['tools/logo-kit.test.mjs',
    'a stamp is refused until the client clears the wording']];

test('the ten guarding tests show what did happen', () => {
  for (const [file, name] of MENDED) {
    const src = fs.readFileSync(`${ROOT}${file}`, 'utf8');
    assert.ok(src.includes(name), `${file}: ${name} is gone`);
    assert.deepEqual(negativeOnly(src, file).filter((t) => t.name === name),
      [], `${file}: ${name}`);
  }
});
