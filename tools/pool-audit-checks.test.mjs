// Where checks 3, 4 and 5 of the full pool audit were wrong: the told
// prices are no breach, a maker guide belongs to a model and not to one
// service, and a record reader that labels a missing service calls no
// model.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ownerItems } from "./lib/pool-audit-owner.mjs";
import { isModelGuide } from "./lib/pool-audit-scope.mjs";
import { serviceDefaultProblems } from "./lib/door-scan-pool.mjs";
import { fileProblems, walk } from "./lib/door-scan.mjs";
import { REPO } from "./lib/knowledge-pool.mjs";

const FILE = "skills/costing-analyst/price.md";
const items = (text) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pool-price-"));
  fs.mkdirSync(path.join(root, path.dirname(FILE)), { recursive: true });
  fs.writeFileSync(path.join(root, FILE), text);
  return ownerItems({ root, entries: [{ source: FILE, segment: "craft" }] });
};

test("the two told package prices are no breach (4vf)", () => {
  assert.deepEqual(items("AED 5,000 for 16 pieces\n"
    + "and AED 8,000 for 30 (6\n"), []);
});

test("a figure the text holds back is no breach", () => {
  assert.deepEqual(items("Paid ads: AED 3,000 a month is agreed (4hq),\n"
    + "shown only once its cost is measured.\n"), []);
});

test("planted: any other AED figure still fails", () => {
  assert.equal(items("A logo costs AED 900.\n").length, 1);
  assert.equal(items("AED 5,000 a month, or AED 500 a year.\n").length, 1);
  assert.equal(items("Paid ads: AED 3,000 a month.\nBill it.\n").length, 1);
});

test("a maker guide is a model's, not one service's", () => {
  assert.ok(isModelGuide("docs/benchmarks/makers/video-muse.md"));
  assert.ok(!isModelGuide("skills/video-editing/video.md"));
});

test("the proof report's label is no service default of a call", () => {
  const line = 'const s = c.pool?.services ?? [c.service ?? "none"];';
  assert.deepEqual(serviceDefaultProblems("tools/lib/pool-proof.mjs",
    line), []);
  assert.equal(serviceDefaultProblems("tools/lib/other.mjs", line).length,
    1);
});

test("the 3D dry run is a scripted testkit, not a model call", () => {
  const kit = "tools/lib/motion-model-testkit.mjs";
  const read = (f) => fs.readFileSync(path.join(REPO, f), "utf8");
  assert.deepEqual(fileProblems(kit, read(kit)), []);
  // the exemption holds only while tests alone run it
  const users = ["tools", "packages", "engines", "apps"]
    .flatMap((d) => walk(path.join(REPO, d)))
    .filter((f) => /from ['"][^'"]*motion-model-testkit/
      .test(fs.readFileSync(f, "utf8")));
  assert.deepEqual(users, []);
});
