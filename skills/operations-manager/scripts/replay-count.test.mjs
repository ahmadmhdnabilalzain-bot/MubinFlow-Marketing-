import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const run = (...a) => execFileSync("node",
  [path.join(here, "replay-count.mjs"), ...a], { encoding: "utf8" });

import fs from "node:fs";
import os from "node:os";

test("prints the three counts and the wrong share", () => {
  const f = path.join(os.tmpdir(), "replay-" + process.pid + ".csv");
  fs.writeFileSync(f, "a,yes,-\nb,no,2026-01-01T00:00:00Z\nc,no,-\n");
  const out = run(f, "--now", "2026-06-01T00:00:00Z");
  fs.unlinkSync(f);
  assert.match(out, /duplicates\): 1/);
  assert.match(out, /expired: 1/);
  assert.match(out, /still valid: 1/);
  assert.match(out, /2 of 3 \(66.7%\)/);
});
