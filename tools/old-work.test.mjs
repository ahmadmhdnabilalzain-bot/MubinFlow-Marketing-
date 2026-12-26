import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { headHistory, oldWorkHits } from "./lib/old-work.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const list = JSON.parse(
  readFileSync(new URL("../org/old-work.json", import.meta.url), "utf8"),
);

function isShallow() {
  const args = ["rev-parse", "--is-shallow-repository"];
  const out = execFileSync("git", args, { cwd: root, encoding: "utf8" });
  return out.trim() === "true";
}

test("this version holds no work of a paused session", (t) => {
  if (isShallow()) {
    assert.ok(
      process.env.CI,
      "shallow clone: the history cannot be seen; run git fetch --unshallow",
    );
    t.diagnostic("shallow clone: only the fetched part of history was seen");
  }
  assert.deepEqual(oldWorkHits(headHistory(root), list.commits), []);
});

test("a history that holds a listed commit is caught", () => {
  const bad = list.commits[0].padEnd(40, "0");
  const history = ["f".repeat(40), bad];
  assert.deepEqual(oldWorkHits(history, list.commits), [bad]);
});

test("the list is not empty and each branch has a name", () => {
  assert.ok(list.why);
  assert.ok(list.commits.length > 0);
  for (const id of list.commits) assert.match(id, /^[0-9a-f]{12}$/);
  const branches = Object.entries(list.branches);
  assert.ok(branches.length > 0);
  for (const [name, heads] of branches) {
    assert.match(name, /^claude\/w-[a-z0-9-]+$/);
    assert.ok(heads.length > 0, name);
    for (const head of heads) assert.match(head, /^[0-9a-f]{40}$/);
  }
});
