// Retrieval quality (LEDGER 4tz): negation, own pack first, a floor,
// and the fixed eval that fails below 0.8 precision@6.
import test from "node:test";
import assert from "node:assert/strict";
import { queryOf, retrieve, passagesOf } from "./lib/pool-retrieve.mjs";
import { loadEval, runEval } from "./lib/retrieval-eval.mjs";
import { loadPool } from "./lib/knowledge-pool.mjs";

const BAKERY = "A logo for a neighbourhood bakery in Al Quoz: Latin trade "
  + "name only, no Arabic wordmark, five routes and a shop sign.";

test("a word after no, not, without is excluded, not searched", () => {
  const q = queryOf("Write the page without stock photos, never use a "
    + "carousel, no Arabic");
  for (const w of ["stock", "carousel", "arabic"]) {
    assert.ok(q.excluded.includes(w), w);
    assert.ok(!q.terms.includes(w), w);
  }
  assert.ok(q.terms.includes("write") && q.terms.includes("page"));
});

test("'Latin only' rules out Arabic and is not searched for", () => {
  const q = queryOf("Latin trade name only, five routes");
  assert.ok(q.excluded.includes("arabic"));
  assert.ok(!q.terms.includes("latin"));
  assert.ok(q.terms.includes("routes"));
  assert.deepEqual(queryOf("Arabic only captions").excluded.sort(),
    ["english", "latin"]);
});

test("the owners of every pack are in the index (own-pack weight)", () => {
  const o = loadPool().owners;
  assert.ok(o["logo-designer"].includes("logo-designer"));
  assert.ok(Object.keys(o).length > 40);
});

test("the bakery task pulls no Arabic passage and ranks its own pack",
  () => {
    const got = retrieve({ services: ["logo-and-identity"], role:
      "logo-designer", query: BAKERY });
    assert.ok(got.length > 0);
    for (const p of got) assert.ok(!/arabic/i.test(p.path), p.path);
    const own = got.filter((p) => p.path.startsWith(
      "skills/logo-designer/"));
    assert.ok(own.length >= 3, `${own.length} of ${got.length}`);
    assert.ok(got[0].path.startsWith("skills/logo-designer/")
      || got[0].path.startsWith("docs/benchmarks/logo-identity/"));
  });

test("the role's own pack outranks another role's on the same task", () => {
  const t = "Plan the paid campaign: audiences, budget split, tracking";
  const a = retrieve({ services: ["social-campaigns"], role:
    "ppc-specialist", query: t });
  const b = retrieve({ services: ["social-campaigns"], role:
    "performance-lead", query: t });
  const first = (g) => g[0].path.split("/")[1];
  assert.equal(first(a), "ppc-specialist");
  assert.equal(first(b), "performance-lead");
});

test("a relevance floor: nothing below a third of the best", () => {
  const got = retrieve({ services: ["seo-geo"], role: "ai-search", query:
    "Get a law firm's practice pages cited by AI answer engines: answer "
    + "blocks, entity facts and sources.", limit: 40, maxChars: 1e9 });
  assert.ok(got.length >= 1 && got.length < 40, `${got.length}`);
  const top = Math.max(...got.map((p) => p.ev));
  assert.ok(got.every((p) => p.ev >= top / 3));
});

test("a task that is only noise returns nothing, not a filler", () => {
  assert.deepEqual(retrieve({ services: ["website"], role: "web-developer",
    query: "xqzv wvyk plmn" }), []);
  assert.deepEqual(retrieve({ services: ["website"], role: "web-developer",
    query: "the and for" }), []);
});

test("every passage has two of the task's words (a long task)", () => {
  const got = retrieve({ services: ["website"], role: "web-developer",
    query: "bilingual clinic homepage booking form right-to-left" });
  assert.ok(got.length > 0);
  for (const p of got) {
    const lo = p.text.toLowerCase();
    const n = ["bilingual", "clinic", "homepage", "booking", "form",
      "right-to-left"].filter((w) => lo.includes(w)).length;
    assert.ok(n >= 2, `${p.id}: ${n}`);
  }
});

test("the fixed eval: 12 tasks, two per service, precision@6 >= 0.8", () => {
  const ev = loadEval();
  assert.equal(ev.tasks.length, 12);
  const per = {};
  for (const t of ev.tasks) per[t.service] = (per[t.service] ?? 0) + 1;
  assert.ok(Object.values(per).every((n) => n === 2));
  const r = runEval();
  assert.ok(r.mean >= ev.minPrecision, `precision@6 ${r.mean.toFixed(3)}`);
});

test("planted: a retriever that fills with noise fails the eval", () => {
  const noise = () => [1, 2, 3, 4, 5, 6].map((i) => ({
    path: `skills/operations-manager/x${i}.md` }));
  const r = runEval({ retrieve: noise });
  assert.ok(r.mean < loadEval().minPrecision);
  assert.equal(runEval({ retrieve: () => [] }).mean, 0);
});

test("passages cut at blank lines with line ranges", () => {
  const ps = passagesOf(`a\n\n${"w ".repeat(900)}\n\nz\n`);
  assert.ok(ps.length >= 2);
  assert.ok(ps.every((p) => p.from >= 1 && p.to >= p.from));
});

// ---- audit 5.7: every door path retrieves; reviews read review-bar ----
import fs from "node:fs";
import { assemble } from "./lib/model-door.mjs";
import { fileProblems } from "./lib/door-scan.mjs";

test("a review step retrieves from review-bar, a make step does not", () => {
  const q = "Review this logo brief against the checklist: routes, "
    + "rounds, hand-over, size test sheet and rights line.";
  const base = { service: "logo-and-identity", query: q };
  const rev = assemble("quality-reviewer", undefined, { ...base,
    stepKind: "review" });
  const mk = assemble("quality-reviewer", undefined, base);
  assert.ok(rev.passages.length > 0 && mk.passages.length > 0);
  assert.ok(rev.passages.some((p) => p.segment.endsWith("/review-bar")));
  assert.ok(!mk.passages.some((p) => p.segment.endsWith("/review-bar")));
});

test("every review step passes stepKind 'review' (source wiring)", () => {
  for (const f of ["tools/lib/claude-ask.mjs", "tools/claude-seat.mjs",
    "tools/lib/gen-loop-chat.mjs", "packages/runner/src/floor-seats.ts"]) {
    const t = fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
    assert.match(t, /stepKind/, f);
    assert.match(t, /review/, f);
  }
});

test("planted: a door call with no query is named by the scan", () => {
  const bad = "await gatedCommand({ provider: 'anthropic' }, "
    + "async (k) => ask(withKnowledge(s, k)));";
  assert.match(fileProblems("tools/q.mjs", bad).join(), /without a `query`/);
  const ok = bad.replace("provider:", "query: task, provider:");
  assert.ok(!fileProblems("tools/q.mjs", ok).join().includes("query"));
});

test("the pool notice does not send a toolless seat to a shell", () => {
  const k = assemble("copywriter", undefined, { service: "website" });
  assert.match(k.prefix, /You work from what is given/);
  assert.match(k.prefix, /A seat with a shell may/);
  assert.doesNotMatch(k.prefix, /Open the pool before you act/);
  assert.doesNotMatch(k.prefix, /\. Search: node tools\/pool\.mjs/);
});

test("a seat's own pack is searched though no opened guide is in it", () => {
  // the case of the fault: guides of other packs opened, the answer in
  // the seat's own pack
  const got = retrieve({ services: ["website"], role: "cro-specialist",
    query: "heatmaps and session recordings on a booking site, consent "
      + "banner and data layer",
    opened: { actions: [], packs: new Set(["web-developer"]) } });
  assert.ok(got.some((p) => p.path.startsWith("skills/cro-specialist/")),
    got.map((p) => p.path).join("\n"));
});
