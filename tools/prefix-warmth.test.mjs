// The door's prefix is priced cold once, then warm (LEDGER 4sk, 4tz).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { isWarm, markWarm, WARM_MS } from "./lib/prefix-warmth.mjs";
import { estimateSeatUsd } from "./lib/seat-cost.mjs";

process.env.MF_WARM_FILE = path.join(fs.mkdtempSync(path.join(os.tmpdir(),
  "warm-")), "w.json");

test("a prefix is cold until used, warm for five minutes", () => {
  const p = "rules ".repeat(50);
  assert.equal(isWarm(p), false);
  markWarm(p, 1000);
  assert.equal(isWarm(p, 1000 + WARM_MS - 1), true);
  assert.equal(isWarm(p, 1000 + WARM_MS + 1), false);
  assert.equal(isWarm("another prefix"), false);
});

test("a warm prefix is priced at the read rate, a cold one at write", () => {
  const prefix = "r".repeat(200_000);
  const sys = `${prefix}\nThe seat's own words.`;
  const cold = estimateSeatUsd("sonnet", sys, "hi", 0, { prefix });
  const warm = estimateSeatUsd("sonnet", sys, "hi", 0, { prefix,
    warm: true });
  const plain = estimateSeatUsd("sonnet", sys, "hi");
  assert.equal(cold, plain);
  assert.ok(warm < cold / 4, `${warm} v ${cold}`);
  assert.ok(warm > 0);
});

test("the cache is per model: one model's write is not the other's", () => {
  const p = "seat knowledge ".repeat(50);
  const at = Date.now();
  markWarm(p, at, "claude-sonnet-5-6");
  assert.equal(isWarm(p, at + 1, "claude-sonnet-5-6"), true);
  assert.equal(isWarm(p, at + 1, "claude-opus-5-6"), false);
});
