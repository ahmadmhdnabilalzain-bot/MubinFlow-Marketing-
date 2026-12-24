// The real table of this repository is current and has no new fault.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

test("the repository's step table passes", () => {
  const out = execFileSync(process.execPath, ["--import", "tsx",
    "tools/step-tools.mjs"], { encoding: "utf8" });
  assert.match(out, /step-tools: \d+ rows/);
});
