import test from "node:test";
import assert from "node:assert/strict";
import { creatorPrice, shootPrice } from "./creator-price.mjs";

test("flat 20 per cent at every price (4hp)", () => {
  assert.equal(creatorPrice(300).client, 360);
  assert.equal(creatorPrice(1200).client, 1440);
  assert.equal(creatorPrice(4000).client, 4800);
  assert.equal(creatorPrice(8000).client, 9600);
  assert.equal(creatorPrice(20000).client, 24000);
});

test("no band edges: 500, 2500, 5000, 10000 stay at x 1.2", () => {
  assert.equal(creatorPrice(500).client, 600);
  assert.equal(creatorPrice(2500).client, 3000);
  assert.equal(creatorPrice(5000).client, 6000);
  assert.equal(creatorPrice(10000).client, 12000);
  assert.notEqual(creatorPrice(300).client, 1500);
});

test("shoot is lines plus 20 per cent; bad input throws", () => {
  const s = shootPrice([800, 450, 250]);
  assert.equal(s.client, 1800);
  assert.throws(() => creatorPrice(0));
  assert.throws(() => shootPrice([]));
});
