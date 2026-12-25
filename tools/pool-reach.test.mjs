// Proof of reach: what each agent's call must carry, it carries, and a
// pack an agent owns is open to its search.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { retrieve } from "./lib/pool-retrieve.mjs";
import { mustOf, pairs, reachOf } from "./lib/pool-reach.mjs";
import { unwritten } from "./lib/pool-reach-settled.mjs";
import { EXEMPT } from "./lib/pool-reach-orphans.mjs";
import { REPO } from "./lib/knowledge-pool.mjs";

test("every one of the 23 agents has a step", () => {
  assert.equal(new Set(pairs(REPO).map((p) => p.agent)).size, 23);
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

test("only a list of links is exempt from reach", () => {
  const is = (f) => EXEMPT.some(([re, why]) => why && re.test(f));
  assert.ok(is("skills/ai-search/sources.md"));
  assert.ok(!is("skills/ai-search/SKILL.md"));
});

test("planted: a settled answer not yet written in is listed", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "settled-"));
  const put = (f, text) => {
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), text);
  };
  put("org/settled/more-x.json", JSON.stringify({ entries: [{ id: "x",
    places: [{ file: "skills/a/b.md", says: ["two free", "rounds."] }] }] }));
  put("skills/a/b.md", "A piece gets two free\nrounds, then none.");
  assert.deepEqual(unwritten(root).map((r) => r.why), ["old words stand"]);
  put("skills/a/b.md", "A piece gets one free round.");
  assert.deepEqual(unwritten(root), []);
});

test("every settled answer stands in the page it settles", () => {
  assert.deepEqual(unwritten(REPO), []);
});
