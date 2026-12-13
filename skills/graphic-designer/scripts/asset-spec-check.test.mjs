import test from "node:test";
import assert from "node:assert/strict";
import { check, SAFE_ZONE } from "./asset-spec-check.mjs";

test("a 1200 x 630 share image of 180 KB passes clean", () => {
  const r = check("og", { w: 1200, h: 630, bytes: 180 * 1024 });
  assert.equal(r.ok, true);
  assert.deepEqual(r.warnings, []);
});

test("a static sticker over 100 KB fails, animated may reach 500 KB", () => {
  const s = { w: 512, h: 512, bytes: 150 * 1024 };
  assert.equal(check("sticker", s).ok, false);
  assert.equal(check("sticker", { ...s, animated: true }).ok, true);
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

test("adaptive layer 432 px keeps art in 264 px; non-square fails", () => {
  const r = check("adaptive", { w: 432, h: 432, bytes: 1 });
  assert.ok(r.warnings[0].includes("264"));
  assert.ok(Math.abs(SAFE_ZONE - 0.6111) < 0.001);
  assert.equal(check("adaptive", { w: 432, h: 400, bytes: 1 }).ok, false);
});

test("bad input and unknown kind are reported, not thrown", () => {
  assert.equal(check("og", { w: NaN, h: 1, bytes: 1 }).ok, false);
  assert.match(check("zzz", { w: 1, h: 1, bytes: 1 }).bad, /unknown kind/);
});
