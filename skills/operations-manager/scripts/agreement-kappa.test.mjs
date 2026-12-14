import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const run = (...a) => execFileSync("node",
  [path.join(here, "agreement-kappa.mjs"), ...a], { encoding: "utf8" });

import fs from "node:fs";
import os from "node:os";

test("prints raw, chance, kappa and a verdict", () => {
  const f = path.join(os.tmpdir(), "kappa-" + process.pid + ".csv");
  fs.writeFileSync(f, "# no header\na,a\na,b\nb,b\nb,b\n");
  const out = run(f);
  fs.unlinkSync(f);
  assert.match(out, /raw agreement 0.750/);
  assert.match(out, /chance agreement 0.500/);
  assert.match(out, /kappa 0.500/);
  assert.match(out, /not reliable/);
  assert.match(out, /disagreeing items: 2/);
});
