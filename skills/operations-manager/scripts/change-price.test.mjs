import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const run = (...a) => execFileSync("node",
  [path.join(here, "change-price.mjs"), ...a], { encoding: "utf8" });

test("shows cost, the owner's price and the margin, no multiplier", () => {
  const out = run("--rate", "100", "--in", "10", "--over", "2",
    "--out", "3", "--extras", "50", "--price", "1200");
  assert.match(out, /out of scope: cost AED 350/);
  assert.match(out, /over volume: cost AED 200/);
  assert.match(out, /cost AED 550, owner's price AED 1200, margin AED 650/);
  assert.match(out, /flag: none/);
  assert.doesNotMatch(out, /x 5|times five/i);
});

test("the price never follows the cost", () => {
  const at = (rate) => run("--rate", String(rate), "--out", "3",
    "--price", "900");
  assert.match(at(100), /owner's price AED 900/);
  assert.match(at(400), /owner's price AED 900/);
  assert.match(at(400), /flag: cost is above half the price/);
});

test("refuses a missing price: no price, the owner sets it", () => {
  assert.throws(() => run("--rate", "100", "--out", "3"),
    /no price: the owner sets it/);
});

test("refuses a discount", () => {
  assert.throws(() => run("--rate", "100", "--discount", "0.1"),
    /discount/);
});
