import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const run = (...a) => execFileSync("node",
  [path.join(here, "capacity-check.mjs"), ...a], { encoding: "utf8" });

test("prints ratios, three loads and the growing word", () => {
  const out = run("--available", "100", "--planned", "90",
    "--pairs", "10:12,10:10");
  assert.match(out, /mean ratio 1.1 /);
  assert.match(out, /estimate: 90 h, load 90%, gap to 80%: 10 h/);
  assert.match(out, /p85: 108 h.*growing/);
});
