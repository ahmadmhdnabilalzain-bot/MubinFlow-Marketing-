// The margin of an order from the real usage files (LEDGER 4lt).
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { costLines, jobFolders, orderUsage } from "./lib/order-usage.mjs";
import { USAGE_FILE, writeOrderId } from "./lib/usage.mjs";

const line = (kind, costUsd) => ({ job: "x", kind, costUsd,
  provider: "google", model: "m" });
function job(root, name, order, lines) {
  const dir = path.join(root, "internal", name);
  fs.mkdirSync(dir, { recursive: true });
  if (order) writeOrderId(dir, order);
  fs.writeFileSync(path.join(dir, USAGE_FILE),
    lines.map((l) => JSON.stringify(l)).join("\n") + "\n");
}
const mk = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "margin-"));
  job(root, "INT-a", "acme-site", [line("models", 1), line("pictures", 2),
    line("video", "unknown")]);
  job(root, "INT-b", "bolt-site", [line("voice", 50)]);
  job(root, "INT-c", null, [line("hosting", 10)]);
  return root;
};

test("only the jobs of the order are its cost; the rest is unassigned",
  () => {
    const root = mk();
    assert.equal(jobFolders(root).length, 3);
    const { own, loose } = orderUsage(root, "acme-site");
    assert.equal(own.length, 3);
    assert.deepEqual(loose.map((l) => l.kind), ["hosting"]);
  });

test("costs turn into dirhams at the peg; unknown calls are counted",
  () => {
    const { costs, unknown } = costLines([line("models", 1),
      line("video", "unknown")], "acme-site", 3.6725);
    assert.deepEqual(costs, [{ order: "acme-site", kind: "models",
      costAed: "3.67" }]);
    assert.equal(unknown, 1);
  });

test("the command prints the order's margin and the unassigned", () => {
  const root = mk();
  const r = spawnSync("node", ["--import", "tsx", "tools/order-margin.mjs",
    "acme-site", "--price", "100.00", "--client", "acme", "--root", root,
    "--json"], { encoding: "utf8", cwd: path.join(import.meta.dirname,
    "..") });
  assert.equal(r.status, 0, r.stderr);
  const j = JSON.parse(r.stdout);
  const o = j.orders[0];
  assert.equal(o.price, "100.00");
  assert.equal(o.byKind.models, "3.67");
  assert.equal(o.byKind.pictures, "7.35");
  assert.equal(o.byKind.voice, "0.00");
  assert.equal(o.cost, "11.02");
  assert.equal(o.margin, "88.98");
  assert.equal(j.unassigned.hosting, "36.73");
  assert.equal(j.unknownCalls, 1);
});

test("the command refuses a missing price", () => {
  const r = spawnSync("node", ["--import", "tsx", "tools/order-margin.mjs",
    "acme-site", "--root", mk()], { encoding: "utf8",
    cwd: path.join(import.meta.dirname, "..") });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /usage: order-margin/);
});
