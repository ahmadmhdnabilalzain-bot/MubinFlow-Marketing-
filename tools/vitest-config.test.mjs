// Every vitest config leaves agent worktrees (.claude/**) alone, and a
// journey test never runs on the 5 s default timeout.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const files = execFileSync("git", ["ls-files", "--cached", "--others",
  "--exclude-standard", "*vitest*.config.ts"], { encoding: "utf8" })
  .split("\n").filter(Boolean);

test("there are vitest configs to check", () => {
  assert.ok(files.length > 50);
});

test("every vitest config excludes .claude/**", () => {
  // the root file only re-exports the journeys config
  const bad = files.filter((f) => f !== "vitest.config.ts"
    && !readFileSync(f, "utf8").includes('".claude/**"'));
  assert.deepEqual(bad, []);
});

const timeout = (f) => Number(/testTimeout:\s*([\d_]+)/.exec(
  readFileSync(f, "utf8"))?.[1]?.replaceAll("_", ""));

test("the journeys config gives a journey at least 30 s", () => {
  assert.ok(timeout("vitest.journeys.config.ts") >= 30_000);
});

test("a bare run from the root reads the journeys config", () => {
  assert.match(readFileSync("vitest.config.ts", "utf8"),
    /from "\.\/vitest\.journeys\.config"/);
});
