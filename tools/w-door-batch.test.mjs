// W-DOOR items 2 and 5 (LEDGER 4tz): the batch POST is a paid call that
// carries the pool in EACH request's params; a call that cannot carry
// the pool is refused, not sent.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { plantBrief } from "./lib/brief-fixture.mjs";
import { inject, assemble } from "./lib/model-door.mjs";
import { gatedFetch, readUsageRaw, withUsage, writeCap } from
  "./lib/usage.mjs";
import { isPaid, readRequest } from "./lib/usage-meter.mjs";

const BATCH = "https://api.anthropic.com/v1/messages/batches";
const params = (system) => ({ model: "claude-sonnet-5-5", max_tokens: 50,
  ...(system ? { system } : {}),
  messages: [{ role: "user", content: "hi" }] });
const batchBody = (system) => JSON.stringify({ requests: [
  { custom_id: "step", params: params(system) }] });

function job(service = "social-content") {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "wdoor-"));
  const dir = path.join(root, "internal", "INT-wdoor");
  fs.mkdirSync(dir, { recursive: true });
  plantBrief(root, "o-wdoor");
  writeCap(dir, 5);
  const ctx = { job: "INT-wdoor", step: "s", role: "copywriter", root,
    order: "o-wdoor", service };
  return { dir, run: (fn) => withUsage(ctx, fn) };
}

function stub(answer) {
  const real = globalThis.fetch;
  const sent = [];
  globalThis.fetch = async (u, init) => {
    sent.push({ url: String(u), init });
    return new Response(JSON.stringify(answer(String(u))), { status: 200,
      headers: { "content-type": "application/json" } });
  };
  return { sent, restore: () => { globalThis.fetch = real; } };
}

test("a batch submission is a paid call, reading its results too", () => {
  const post = readRequest(BATCH, "POST", batchBody());
  assert.equal(isPaid(post), true);
  assert.equal(isPaid(readRequest(`${BATCH}/msgbatch_x/results`, "GET")),
    true);
  assert.equal(isPaid(readRequest(`${BATCH}/msgbatch_x`, "GET")), false);
});

test("the batch carries the pool in each request's params", async () => {
  const j = job();
  const s = stub(() => ({ id: "msgbatch_a1", processing_status:
    "in_progress" }));
  try {
    await j.run(() => gatedFetch(BATCH, { method: "POST",
      body: batchBody("You write.") }));
  } finally { s.restore(); }
  const body = JSON.parse(s.sent[0].init.body);
  assert.equal(body.system, undefined, "nothing at the envelope's top");
  const sys = JSON.stringify(body.requests[0].params.system);
  assert.match(sys, /You write\./);
  assert.match(sys, /Banned UI, UX and visual patterns/);
  assert.match(sys, /The knowledge pool: a map/);
  const lines = readUsageRaw(j.dir);
  assert.equal(lines.at(-1).delivered, true);
  assert.ok(lines.at(-1).pool.segments.length > 0);
  assert.equal(lines.at(-1).provider, "anthropic");
});

test("a batch of two requests carries the pool in both", async () => {
  const j = job();
  const s = stub(() => ({ id: "msgbatch_a2" }));
  try {
    await j.run(() => gatedFetch(BATCH, { method: "POST",
      body: JSON.stringify({ requests: [
        { custom_id: "a", params: params() },
        { custom_id: "b", params: params("Own.") }] }) }));
  } finally { s.restore(); }
  for (const r of JSON.parse(s.sent[0].init.body).requests) {
    assert.match(JSON.stringify(r.params.system), /knowledge pool/);
  }
});

test("a batch with no service is refused, nothing sent", async () => {
  const j = job(null);
  const s = stub(() => ({}));
  try {
    await assert.rejects(j.run(() => gatedFetch(BATCH, { method: "POST",
      body: batchBody() })), /names no service/);
  } finally { s.restore(); }
  assert.equal(s.sent.length, 0);
});

test("reading a batch's results files no pool: none was carried",
  async () => {
    const j = job();
    const line = JSON.stringify({ custom_id: "step", result: { type:
      "succeeded", message: { model: "claude-sonnet-5-5", content: [],
        usage: { input_tokens: 100, output_tokens: 10 } } } });
    const real = globalThis.fetch;
    globalThis.fetch = async () => new Response(line, { status: 200,
      headers: { "content-type": "application/x-jsonl" } });
    try {
      await j.run(() => gatedFetch(`${BATCH}/msgbatch_a1/results`));
    } finally { globalThis.fetch = real; }
    const l = readUsageRaw(j.dir).at(-1);
    assert.equal(l.pool, undefined);
    assert.equal(l.delivered, undefined);
    assert.equal(typeof l.costUsd, "number");
  });

test("inject says why a body cannot carry the pool (item 5)", () => {
  const k = assemble("copywriter", undefined, { service: "social-content" });
  const a = inject("anthropic", new Uint8Array([1]), k);
  assert.equal(a.delivered, false);
  assert.match(a.why, /not text/);
  const b = inject("anthropic", "{not json", k);
  assert.equal(b.delivered, false);
  assert.match(b.why, /not JSON/);
  const c = inject("anthropic", JSON.stringify({ requests: [{}] }), k);
  assert.equal(c.delivered, false);
  assert.match(c.why, /no params/);
  const d = inject("anthropic", JSON.stringify({ model: "gemini-image-x" }),
    k);
  assert.equal(d.delivered, false);
  assert.equal(d.exempt, "image-model");
});

test("a text call whose body cannot carry the pool is refused (item 5)",
  async () => {
    for (const body of ["{broken", new Uint8Array([123, 125])]) {
      const j = job();
      const s = stub(() => ({}));
      try {
        await assert.rejects(j.run(() => gatedFetch(
          "https://api.anthropic.com/v1/messages", { method: "POST",
            body })), /cannot carry the pool/);
      } finally { s.restore(); }
      assert.equal(s.sent.length, 0, "the call was not sent");
    }
  });

// ---- item 3: every service string resolves in the map ----
import { serviceLiterals, unknownServices } from "./lib/door-scan.mjs";
import { servicesOf } from "./lib/model-door.mjs";

test("every service string passed in code resolves in the map", () => {
  const REPO = path.join(path.dirname(new URL(import.meta.url).pathname),
    "..");
  assert.deepEqual(unknownServices(REPO, (s) => servicesOf(s)), []);
});

test("planted: a service the map does not know is named", () => {
  assert.deepEqual(serviceLiterals("packages/x/y.ts",
    'run({ service: "seo", task })'), ["seo"]);
  assert.throws(() => servicesOf("seo"), /not a service/);
});

// ---- item 4: no service is defaulted ----
import { SERVICE_BY_PATH, scanServiceDefaults, serviceDefaultProblems }
  from "./lib/door-scan.mjs";

test("no model call defaults its service; path-only ones are listed", () => {
  const root = path.join(path.dirname(new URL(import.meta.url).pathname),
    "..");
  assert.deepEqual(scanServiceDefaults(root), []);
  for (const [f, [, why]] of Object.entries(SERVICE_BY_PATH)) {
    assert.ok(why.length > 5, `${f} needs a reason`);
    assert.ok(fs.existsSync(path.join(root, f)), `${f} is not a file`);
  }
});

test("planted: a defaulted service is named", () => {
  assert.equal(serviceDefaultProblems("tools/claude-seat.mjs",
    "process.env.MF_USAGE_SERVICE ??= 'website';").length, 1);
  assert.equal(serviceDefaultProblems("tools/lib/x.mjs",
    "{ service: spec.service ?? 'website' }").length, 1);
  assert.equal(serviceDefaultProblems("tools/cursors-beat.mjs",
    "process.env.MF_USAGE_SERVICE ??= 'website';").length, 0);
  assert.equal(serviceDefaultProblems("tools/cursors-beat.mjs",
    "process.env.MF_USAGE_SERVICE ??= 'logo';").length, 1);
});

test("a seat call with no service is refused, never defaulted",
  async () => {
    const j = job(null);
    const real = globalThis.fetch;
    let sent = 0;
    globalThis.fetch = async () => { sent += 1; return new Response("{}"); };
    try {
      await assert.rejects(j.run(() => gatedFetch(
        "https://api.anthropic.com/v1/messages", { method: "POST",
          body: JSON.stringify(params()) })), /names no service/);
    } finally { globalThis.fetch = real; }
    assert.equal(sent, 0);
  });

test("planted: make-host's step call may not default its service", () => {
  assert.equal(serviceDefaultProblems("tools/lib/make-host.mjs",
    "service: spec.service ?? 'website',").length, 1);
  assert.equal(serviceDefaultProblems("tools/lib/make-host.mjs",
    "marketingIntakeSet(signed?.service ?? 'website')").length, 0);
});

// ---- item 1: the strategy statements seat is metered at its call site ----
import { fileProblems, scan } from "./lib/door-scan.mjs";
import { spawnSync } from "node:child_process";

test("planted: a council member built and never metered is named", () => {
  const bad = "const m = marketingClaudeCouncilMember({ id: 'x' });";
  assert.match(fileProblems("tools/x.mjs", bad)[0], /never meters it/);
  assert.deepEqual(fileProblems("tools/x.mjs", bad
    + "\nmarketingMeteredSeat(m, {});"), []);
});

test("the strategy statements script meters its seat and names a "
  + "service", () => {
  const root = path.join(path.dirname(new URL(import.meta.url).pathname),
    "..");
  const t = fs.readFileSync(path.join(root, "tools",
    "strategy-statements.mjs"), "utf8");
  assert.match(t, /marketingMeteredSeat\(/);
  assert.deepEqual(scan(root), []);
  const r = spawnSync("node", ["--import", "tsx",
    "tools/strategy-statements.mjs", "--brief", "b", "--facts", "f",
    "--out", fs.mkdtempSync(path.join(os.tmpdir(), "ss-"))],
  { cwd: root, encoding: "utf8" });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /--service is needed/);
});
