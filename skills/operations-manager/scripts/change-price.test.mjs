import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const run = (...a) => execFileSync("node",
  [path.join(here, "change-price.mjs"), ...a], { encoding: "utf8" });

test("prices out-of-scope and over-volume at cost x 5", () => {
  const out = run("--rate", "100", "--in", "10", "--over", "2",
    "--out", "3", "--extras", "50");
  assert.match(out, /out of scope: cost AED 350, price AED 1750/);
  assert.match(out, /over volume: cost AED 200, price AED 1000/);
});

test("refuses a discount", () => {
  assert.throws(() => run("--rate", "100", "--discount", "0.1"),
    /discount/);
});
