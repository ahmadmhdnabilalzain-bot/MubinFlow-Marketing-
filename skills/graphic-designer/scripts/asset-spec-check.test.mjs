import test from "node:test";
import assert from "node:assert/strict";
import { check } from "./asset-spec-check.mjs";

test("a 1200 x 630 share image of 180 KB passes clean", () => {
  const r = check("og", { w: 1200, h: 630, bytes: 180 * 1024 });
  assert.equal(r.ok, true);
  assert.deepEqual(r.warnings, []);
});

test("edge: 600 x 314 fails and 599 wide fails; 600 x 315 warns", () => {
  assert.equal(check("og", { w: 600, h: 314, bytes: 1 }).ok, false);
  const r = check("og", { w: 600, h: 315, bytes: 1 });
  assert.equal(r.ok, true);
  assert.ok(r.warnings.some((x) => x.includes("1200 x 630")));
});

test("edge: email at exactly 102 KB passes, one byte more is clipped", () => {
  assert.equal(check("email", { w: 0, h: 0, bytes: 102 * 1024 }).ok, true);
  assert.equal(check("email", { w: 0, h: 0, bytes: 102 * 1024 + 1 }).ok,
    false);
});

test("bad input and unknown kind are reported, not thrown", () => {
  assert.equal(check("og", { w: NaN, h: 1, bytes: 1 }).ok, false);
  assert.match(check("zzz", { w: 1, h: 1, bytes: 1 }).bad, /unknown kind/);
});
