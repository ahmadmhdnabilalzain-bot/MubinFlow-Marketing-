import test from "node:test";
import assert from "node:assert/strict";
import { checkRow, checkRows } from "./check-rate-card-rows.mjs";

const TODAY = Date.parse("2026-12-13T00:00:00Z");
const hash = "a".repeat(64);
const good = {
  row: "r1", price: "0.6518", source: "S2", sha256: hash,
  dateRead: "2026-12-10", expiry: "2027-01-09",
};

test("a complete row passes", () => {
  assert.deepEqual(checkRow(good, TODAY), []);
});

test("missing source and bad hash are findings", () => {
  const f = checkRow({ ...good, source: "", sha256: "xyz" }, TODAY);
  assert.equal(f.length, 2);
});

test("empty price needs [unverified] and a reason", () => {
  const bare = { ...good, price: "" };
  assert.deepEqual(checkRow(bare, TODAY), [
    "empty price without [unverified]",
  ]);
  const tagged = { ...bare, unverified: true };
  assert.deepEqual(checkRow(tagged, TODAY), [
    "unverified row has no reason",
  ]);
  assert.deepEqual(
    checkRow({ ...tagged, reason: "page would not load" }, TODAY), []);
});

test("expiry must be date read + 30 days and not past", () => {
  assert.equal(checkRow({ ...good, expiry: "2027-02-01" }, TODAY).length, 1);
  const old = { ...good, dateRead: "2026-10-01", expiry: "2026-10-31" };
  assert.match(checkRow(old, TODAY)[0], /expired/);
});

test("findings name the row", () => {
  const out = checkRows([good, { ...good, row: "r2", source: "" }], TODAY);
  assert.deepEqual(out, ["r2: source missing"]);
});
