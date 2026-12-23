import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildReport, toMarkdown, usageDirs } from "./cost-report.mjs";
import { findGaps, PAID_SEAMS, priceText, seamGaps } from
  "./lib/cost-gaps.mjs";
import { priceSource, typeOf } from "./lib/cost-types.mjs";

const line = (o) => JSON.stringify({ job: "INT-x", order: "ord-1",
  provider: "anthropic", model: "claude-sonnet-5-5", step: "a",
  basis: "reported", outcome: "ok", costUsd: 0.5, callId: o.callId
  ?? "c", ...o });

function fixture(lines) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "cost-"));
  const j = path.join(d, "internal", "INT-x");
  fs.mkdirSync(j, { recursive: true });
  fs.writeFileSync(path.join(j, "usage.jsonl"),
    lines.map(line).join("\n") + "\n");
  return d;
}

test("costs add up per order, step and service", () => {
  const root = fixture([{ callId: "1" }, { callId: "2", step: "b",
    costUsd: 0.25 }, { callId: "3", provider: "fal", model: "m",
  basis: "estimate", costUsd: 0.125 }]);
  const r = buildReport({ root, repo: root });
  assert.equal(r.orders.length, 1);
  assert.equal(r.orders[0].costUsd, 0.875);
  assert.equal(r.orders[0].reportedUsd, 0.75);
  assert.equal(r.orders[0].estimatedUsd, 0.125);
  assert.deepEqual(r.orders[0].byStep.map((s) => [s.name, s.costUsd]),
    [["a", 0.625], ["b", 0.25]]);
  assert.equal(r.services.length, 2);
});

test("a pending line closed by an answer is counted once", () => {
  const root = fixture([{ callId: "1", outcome: "pending",
    basis: "pending", costUsd: "unknown" }, { callId: "1" }]);
  const r = buildReport({ root, repo: root });
  assert.equal(r.calls, 1);
  assert.equal(r.total.unknown, 0);
});

test("an unknown cost is listed, never priced as zero", () => {
  const root = fixture([{ callId: "1", costUsd: "unknown",
    outcome: "error" }, { callId: "2" }]);
  const r = buildReport({ root, repo: root });
  assert.equal(r.orders[0].unknown, 1);
  assert.equal(r.orders[0].unknownCalls.length, 1);
  assert.match(toMarkdown(r), /Unknown-cost calls/);
});

test("usageDirs finds usage files and no others", () => {
  const root = fixture([{}]);
  assert.equal(usageDirs(root).length, 1);
  assert.deepEqual(usageDirs(path.join(root, "none")), []);
});

test("the report reads and never writes the jobs folder", () => {
  const root = fixture([{}]);
  const before = fs.readdirSync(path.join(root, "internal", "INT-x"));
  buildReport({ root, repo: root });
  assert.deepEqual(fs.readdirSync(path.join(root, "internal", "INT-x")),
    before);
});

test("a raw fetch in a listed seam is a gap with file and line", () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "gap-"));
  fs.mkdirSync(path.join(d, "s"));
  fs.writeFileSync(path.join(d, "s/a.ts"),
    "// fetch(\nconst x = await fetch(u);\n");
  const seams = [{ file: "s/a.ts", vendor: "V", what: "w", price: "p" }];
  assert.deepEqual(seamGaps(d, seams).map((g) => [g.file, g.line]),
    [["s/a.ts", 2]]);
});

test("the three Claude API seams go through the gateway", () => {
  const files = ["packages/package-plan/src/live.ts",
    "packages/rival-find/src/live-search.ts"];
  for (const f of files) {
    const t = fs.readFileSync(f, "utf8");
    assert.match(t, /await gatedFetch\(/, f);
    assert.doesNotMatch(t, /await fetch\(/, f);
  }
  const q = fs.readFileSync("packages/queue/src/metered-session.ts",
    "utf8");
  assert.match(q, /fetchMetered[^]*await gatedFetch\(/);
  const gaps = findGaps(".").map((g) => g.file);
  for (const f of [...files, "packages/queue/src/metered-session.ts"]) {
    assert.ok(!gaps.includes(f), f);
  }
});

test("orders are grouped by type, with a mean per order", () => {
  const root = fixture([{ callId: "1", step: "website-concept" },
    { callId: "2", order: "ord-2", step: "concept-preview",
      costUsd: 1.5 }, { callId: "3", order: "ord-3", step: "billing",
      costUsd: 0.25 }]);
  const r = buildReport({ root, repo: root });
  const web = r.orderTypes.find((t) => t.type === "website");
  assert.equal(web.orders, 2);
  assert.equal(web.costUsd, 2);
  assert.equal(web.perOrderUsd, 1);
  assert.equal(r.orderTypes.find((t) => t.type === "other").orders, 1);
  assert.match(toMarkdown(r), /Cost per order type/);
});

test("a price row carries its dated page", () => {
  const p = priceSource("anthropic/claude-sonnet-5-5:in");
  assert.equal(p.micros, 2);
  assert.match(p.source, /^https:\/\/platform\.claude\.com\//);
  assert.match(p.readAt, /^2026-12-\d\d$/);
  assert.equal(priceSource("nope/none").micros, null);
  assert.equal(typeOf({ byStep: [{ name: "website-concept" }] }),
    "website");
});

test("every priced vendor has rows with a page and a date", () => {
  for (const s of PAID_SEAMS.filter((x) => x.priced)) {
    assert.match(priceText(s), /^priced/, s.vendor);
  }
  const rows = JSON.parse(fs.readFileSync("tools/lib/usage-prices.json",
    "utf8")).rows;
  for (const [k, r] of Object.entries(rows)) {
    assert.ok(r.source && r.readAt, `${k} has no source or date`);
  }
});

test("Telr is not a gap (4rj) and the Batches seam is metered", () => {
  const gaps = findGaps(".").map((g) => g.file);
  assert.ok(!gaps.some((f) => /pay-telr/.test(f)));
  assert.ok(!gaps.includes("packages/queue/src/metered-session.ts"));
});

test("the gateway import sits between statements, not inside one", () => {
  for (const f of ["packages/queue/src/metered-session.ts",
    "packages/package-plan/src/live.ts",
    "packages/rival-find/src/live-search.ts"]) {
    const t = fs.readFileSync(f, "utf8");
    assert.doesNotMatch(t, /\bfrom\n\s*import /, f);
  }
});
