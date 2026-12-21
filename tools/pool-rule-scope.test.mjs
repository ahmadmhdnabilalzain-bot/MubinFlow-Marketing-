// Owner rules reach every agent service unless cut for a stated reason
// (LEDGER 4ut, 4uy): the digest copies, the reviewed scope file and the
// audit's check 7 agree.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { REPO, SERVICES } from "./lib/knowledge-pool.mjs";
import { ledgerCuts, cutOf, expectedCuts } from "./lib/pool-ledger-cuts.mjs";
import { scopeFaults } from "./lib/pool-rule-scope.mjs";
import { ruleItems } from "./lib/pool-audit-rules.mjs";
import { isActive, loadScope } from "./lib/ledger-scope.mjs";

const put = (root, rel, text) => {
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), text);
};
const copy = (s) => fs.readFileSync(path.join(REPO, "pool", s,
  "order-steps/docs/ledger/rules-in-force.md"), "utf8");

const BOUNDARY = ["4qq", "4un", "4uo", "4fq", "4po", "4ri", "4pe", "4om",
  "4qs", "4oj"];

test("4qq, 4un, 4uo and 4fq reach all six service copies", () => {
  // switched (4vn): a copy holds the rule cards of its own service, so
  // only the boundary rules that bind every deliverable reach all six
  const on = isActive(loadScope(REPO));
  const cut = new Set(ledgerCuts(REPO).map((c) => c.item));
  for (const s of SERVICES) {
    const text = copy(s);
    for (const id of on ? ["4fq"] : BOUNDARY) {
      assert.ok(on || !cut.has(`- ${id}:`), `${id} is cut`);
      assert.ok(text.includes(`\n- ${id}: `), `${s} lacks ${id}`);
    }
  }
});

const PLANT = "# L\n\n- **4aa** (2026-01-01) Owner: say one. Rule: do one.\n"
  + "- **4ab** (2026-01-02) Owner: say two. Rule: do two.\n";
function plantedRoot() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "rscope-"));
  put(root, "LEDGER.md", PLANT);
  put(root, "org/ledger-map/a.json", JSON.stringify([{ id: "4aa",
    class: "rule", grade: "enforced", evidence: [] }]));
  return root;
}

test("a planted entry with no record reaches all six services", () => {
  const root = plantedRoot();
  assert.deepEqual(ledgerCuts(root), []);
  for (const s of SERVICES) assert.ok(!expectedCuts(root, s).has("4ab"));
  assert.equal(cutOf({ id: "4ab", title: "t", rule: "do two" },
    new Map()), null);
});

test("a fact record and a lead rule are cut; a scope row narrows", () => {
  const f = { id: "4ab", title: "t", rule: "do two" };
  assert.deepEqual(cutOf(f, new Map([["4ab", "fact"]])).services, ["lead"]);
  assert.equal(cutOf(f, new Map([["4ab", "fact"]]), new Map(),
    new Set(["4ab"])), null);
  const lead = { id: "4ac", title: "t", rule: "the lead merges" };
  assert.deepEqual(cutOf(lead, new Map([["4ac", "rule"]])).services,
    ["lead"]);
  const row = { id: "4ab", services: ["website"], why: "owner 4ab" };
  assert.deepEqual(cutOf(f, new Map([["4ab", "rule"]]),
    new Map([["4ab", row]])).services, ["website"]);
});

test("a scope row needs real services and the owner's ruling", () => {
  assert.deepEqual(scopeFaults([{ id: "4ab", services: ["website"],
    why: "owner ruling 4ab limits it" }]), []);
  const bad = scopeFaults([{ id: "4ab", services: ["nowhere"], why: "x" },
    { id: "4ac", services: SERVICES, why: "owner 4ac" }]).join("\n");
  assert.match(bad, /services must be/);
  assert.match(bad, /ruling/);
  assert.match(bad, /no row/);
});

test("planted: check 7 faults an entry cut from a copy with no row", () => {
  const root = plantedRoot();
  const ctx = (scoped) => ({ root, services: ["website"], entries: [],
    map: { scoped, services: { website: { rules: [] } } } });
  const cut = [{ file: "docs/ledger/rules-in-force.md", item: "- 4ab:",
    services: ["lead"], why: "guess" }];
  assert.match(ruleItems(ctx(cut)).join("\n"), /4ab: missing from the web/);
  assert.deepEqual(ruleItems(ctx([])).filter((x) => /missing/.test(x)), []);
});
