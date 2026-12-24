// Proof of reach: what each agent's call must carry, it carries, and a
// pack an agent owns is open to its search.
import test from "node:test";
import assert from "node:assert/strict";
import { retrieve } from "./lib/pool-retrieve.mjs";
import { mustOf, pairs, reachOf } from "./lib/pool-reach.mjs";
import { REPO } from "./lib/knowledge-pool.mjs";

test("every one of the 31 agents has a step", () => {
  assert.equal(new Set(pairs(REPO).map((p) => p.agent)).size, 31);
});

test("a second pack an agent owns is open to its search", () => {
  const got = retrieve({ services: ["seo-geo"], role: "seo-specialist",
    kind: "make", query: "crawlers and access for AI search answers",
    opened: { actions: [], packs: new Set(["web-developer"]) } });
  assert.ok(got.some((p) => p.path.startsWith("skills/ai-search/")),
    got.map((p) => p.path).join(" "));
});

const PAIR = { agent: "copywriter", step: "website-copy", judge: false,
  services: ["website"] };

test("planted: a guide left out of the sent text is missing", () => {
  const row = reachOf(PAIR, REPO, () => ({ files: [], text: "" }));
  assert.ok(mustOf(PAIR, REPO).files.length > 0);
  assert.equal(row.missing.length, row.must.length);
});

test("planted: a refused call is missing, with its reason", () => {
  const row = reachOf(PAIR, REPO, () => ({ error: "no pool record" }));
  assert.deepEqual(row.missing, ["website: no pool record"]);
});

test("the live door carries what a real step must", () => {
  assert.deepEqual(reachOf(PAIR, REPO).missing, []);
});

test("the community manager's steps reach its own pack", () => {
  const got = retrieve({ services: ["social-content"],
    role: "community-manager", kind: "make",
    query: "reply to complaints and set escalation rules",
    opened: { actions: [], packs: new Set() } });
  assert.ok(got.some((p) => p.path.startsWith("skills/community-manager/")),
    got.map((p) => p.path).join(" "));
});
