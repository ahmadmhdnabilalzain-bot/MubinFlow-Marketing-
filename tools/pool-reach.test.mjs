// Reach (LEDGER 4uy): a seat doing a task is handed the file the task
// needs. Each case below was a miss of the pool exam's offline check;
// the test asserts the file's passage is retrieved for the case's own
// task text, with the door's own call (role, step, service).
import test from "node:test";
import assert from "node:assert/strict";
import { loadCases, taskOf } from "./lib/pool-exam-cases.mjs";
import { queryOf, retrieve } from "./lib/pool-retrieve.mjs";

const MISSES = [
  ["logo-and-identity", "logo-09",
    ["skills/business-kit-designer/frameworks/what-we-never-state.md"]],
  ["social-content", "soc-01", [
    "skills/arabic-editor/frameworks/gulf-dialect-by-placement.md",
    "skills/social-media-manager/frameworks/arabic-register.md"]],
  ["seo-geo", "seo-01", ["skills/seo-specialist/playbooks/local-seo.md"]],
  ["seo-geo", "seo-08",
    ["skills/seo-specialist/frameworks/geo-aeo-strategy.md"]],
  ["ugc-photo-video", "ugc-08",
    ["skills/compositor/playbooks/when-not-to-composite.md"]],
  ["ugc-photo-video", "ugc-09",
    ["skills/film-editor/playbooks/hide-generated-faults.md"]],
  ["social-campaigns", "cam-08",
    ["skills/community-manager/checklists/reply-before-sending.md"]],
];

for (const [svc, id, files] of MISSES) {
  test(`${id}: the passages for its task carry ${files.length} file(s)`,
    () => {
      const c = loadCases(svc).find((x) => x.id === id);
      const got = new Set(retrieve({ services: [svc], role: c.role,
        kind: c.step, query: taskOf(c) }).map((p) => p.path));
      for (const f of files) assert.ok(got.has(f), `${id} lacks ${f}`);
    });
}

test("cause: 'when not to X' names X, it does not rule X out", () => {
  const q = queryOf("Decide when not to composite and write the pass "
    + "note. The director asks us to composite it in anyway.");
  assert.ok(q.terms.includes("composite"));
  assert.ok(!q.excluded.includes("composite"));
  assert.ok(queryOf("write it with no carousel").excluded
    .includes("carousel"));
});

test("cause: an upper-case acronym is a term though it is short", () => {
  const q = queryOf("Report on the GEO and AEO visibility of the hotel");
  assert.ok(q.terms.includes("geo") && q.terms.includes("aeo"));
  assert.ok(!queryOf("report on the new and the old").terms
    .includes("new"));
});

test("cause: slang is searched as dialect", () => {
  const q = queryOf("Rewrite the captions in Egyptian slang for fans");
  assert.ok(q.terms.includes("dialect"));
});
