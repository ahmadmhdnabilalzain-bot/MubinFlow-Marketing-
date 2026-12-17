// LEDGER 4mv: the shared Google budget.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { budgetCouncilProblem, liveProblems } from "./lib/council-gate.mjs";

const URL_G = "https://mf-gemini-relay.mubinflow.workers.dev/"
  + "generativelanguage.googleapis.com/v1beta/models/"
  + "gemini-4-carbon:generateContent";
const URL_C = "https://api.anthropic.com/v1/messages";
const real = globalThis.fetch;
let tmp, root, sent, mod;
const line = (usdv, at, extra = {}) => JSON.stringify({ at, job: "INT-a",
  provider: "google", costUsd: usdv, estimateUsd: usdv, outcome: "ok",
  status: 200, ...extra });
const seed = (name, lines) => {
  const d = path.join(root, "internal", name);
  fs.mkdirSync(d, { recursive: true });
  fs.mkdirSync(path.join(d, "order-file"), { recursive: true });
  fs.writeFileSync(path.join(d, "order-file", "cap.json"),
    '{"capUsd":100}');
  fs.writeFileSync(path.join(d, "usage.jsonl"), lines.join("\n") + "\n");
};
const body = { contents: [{ parts: [{ text: "hi" }] }],
  generationConfig: { maxOutputTokens: 2000 } };

beforeEach(async () => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "budget-"));
  root = path.join(tmp, "jobs");
  fs.mkdirSync(root);
  fs.writeFileSync(path.join(tmp, "b.json"), JSON.stringify({ google: {
    usd: 1, from: "2026-12-17T10:35:00+04:00", for: "the test" } }));
  process.env.MF_BUDGET_FILE = path.join(tmp, "b.json");
  process.env.MF_BUDGET_REGISTRY = path.join(tmp, "reg.json");
  mod = await import("./lib/usage.mjs");
  sent = 0;
  seed("INT-b", []);
  globalThis.fetch = async () => { sent++; return new Response("{}",
    { status: 200 }); };
});
afterEach(() => { globalThis.fetch = real;
  delete process.env.MF_BUDGET_FILE; delete process.env.MF_BUDGET_REGISTRY; });

const as = (fn, over = {}) => mod.withUsage({ job: "INT-b", step: "s",
  role: "creative-director", root, ...over }, fn);
const post = (u) => mod.gatedFetch(u, { method: "POST",
  body: JSON.stringify(body) });

test("a google call past the shared budget is refused unsent", async () => {
  seed("INT-a", [line(1, "2026-12-17T12:00:00+04:00")]);
  await assert.rejects(as(() => post(URL_G)), /budget of USD 1/);
  assert.equal(sent, 0);
});

test("pending and failed calls are held at their estimate", async () => {
  seed("INT-a", [line("unknown", "2026-12-17T12:00:00+04:00",
    { outcome: "timeout", status: null, estimateUsd: 1 })]);
  await assert.rejects(as(() => post(URL_G)), mod.UsageRefusal);
  assert.equal(sent, 0);
});

test("calls before `from` do not count", async () => {
  seed("INT-a", [line(5, "2026-12-17T09:00:00+04:00")]);
  const res = await as(() => post(URL_G));
  assert.equal(res.status, 200);
  assert.equal(sent, 1);
});

test("a non-google call is not affected", async () => {
  seed("INT-a", [line(5, "2026-12-17T12:00:00+04:00")]);
  const r = await as(() => post(URL_C)).catch((e) => e);
  assert.doesNotMatch(String(r.message ?? ""), /budget of USD/);
});

test("the budget is shared across jobs in a root", async () => {
  seed("INT-a", [line(0.6, "2026-12-17T12:00:00+04:00")]);
  seed("INT-c", [line(0.6, "2026-12-17T12:00:00+04:00")]);
  await assert.rejects(as(() => post(URL_G)), /1\.2000 is spent/);
});

test("a council whose google worst case passes what is left", () => {
  assert.match(budgetCouncilProblem({ worstUsd: 3, left: 2 }),
    /Google worst case of the run is USD 3\.00 and only USD 2\.00/);
  assert.equal(budgetCouncilProblem({ worstUsd: 1, left: 2 }), null);
  assert.equal(budgetCouncilProblem({ worstUsd: 9, left: null }), null);
});

test("liveProblems carries the google budget problem", () => {
  const out = liveProblems({ input: {}, opts: {}, preflight: [],
    worst: { usd: 0, seats: [], slips: { asks: 0, usd: 0 }, unknown: [] },
    cap: 5, held: 0, now: 1, google: { worstUsd: 3, left: 2 } });
  assert.ok(out.some((p) => /shared Google budget/.test(p)));
});
