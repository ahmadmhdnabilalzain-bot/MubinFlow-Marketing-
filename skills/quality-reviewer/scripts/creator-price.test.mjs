import test from "node:test";
import assert from "node:assert/strict";
import { creatorPrice, shootPrice } from "./creator-price.mjs";

test("each tier", () => {
  assert.equal(creatorPrice(300).client, 600);
  assert.equal(creatorPrice(1200).client, 1700);
  assert.equal(creatorPrice(4000).client, 4800);
  assert.equal(creatorPrice(8000).client, 9000);
  assert.equal(creatorPrice(20000).client, 22000);
});

test("edges are continuous: 500, 2500, 5000, 10000", () => {
  assert.equal(creatorPrice(500).client, 1000);
  assert.equal(creatorPrice(2500).client, 3000);
  assert.equal(creatorPrice(5000).client, 6000);
  assert.equal(creatorPrice(10000).client, 11000);
  assert.notEqual(creatorPrice(300).client, 1500);
});

test("shoot is lines plus 20 per cent; bad input throws", () => {
  const s = shootPrice([800, 450, 250]);
  assert.equal(s.client, 1800);
  assert.throws(() => creatorPrice(0));
  assert.throws(() => shootPrice([]));
});
