import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { BASE, START, newRows, oldRows } from "./lib/old-work.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));

function historySeen() {
  const args = ["rev-parse", "--is-shallow-repository"];
  const shallow = execFileSync("git", args, { cwd: root, encoding: "utf8" });
  const found = spawnSync("git", ["cat-file", "-e", `${BASE}^{commit}`], {
    cwd: root,
  });
  return { shallow: shallow.trim() === "true", base: found.status === 0 };
}

test("this version holds no work from before the start", (t) => {
  const { shallow, base } = historySeen();
  if (shallow || !base) {
    const why = base
      ? "shallow clone: only the fetched part of history can be seen"
      : "the base commit is missing: the history cannot be checked";
    t.diagnostic(why);
    assert.ok(process.env.CI, `${why}; run git fetch --unshallow origin`);
  }
  if (base) assert.deepEqual(oldRows(newRows(root), START), []);
});

test("a commit written before the start is caught, a later one not", () => {
  const before = { sha: "a".repeat(40), at: START - 1 };
  const after = { sha: "b".repeat(40), at: START + 1 };
  assert.deepEqual(oldRows([before, after], START), [before]);
});
