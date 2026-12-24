// The repository is public: what a call wrote back stays on the machine.
// Fails if git would take an answers folder, or already holds one.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ANSWERS } from "./lib/answer-keep.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

test("git ignores the answer folder of every job", () => {
  for (const at of ["jobs/x/internal/INT-x", "work/jobs/internal/INT-y"]) {
    const got = spawnSync("git", ["check-ignore", "-q",
      `${at}/${ANSWERS}/a.txt`], { cwd: root });
    assert.equal(got.status, 0, `${at} is not ignored`);
  }
});

test("no answer text is staged or committed", () => {
  const held = execFileSync("git", ["ls-files", "--", `**/${ANSWERS}/**`],
    { cwd: root, encoding: "utf8" });
  assert.equal(held, "");
});
