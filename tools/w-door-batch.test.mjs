// W-DOOR items 2 and 5 (LEDGER 4tz): the batch POST is a paid call that
// carries the pool in EACH request's params; a call that cannot carry
// the pool is refused, not sent.
import { fileRecord, speechRecord } from "./lib/prompt-record.mjs";
import { approvedScript } from "./lib/prompt-record-testkit.mjs";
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
const params = (system) => ({ model: "claude-sonnet-5-6", max_tokens: 50,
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
    premake: OPEN,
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
      "succeeded", message: { model: "claude-sonnet-5-6", content: [],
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
import { serviceLiterals, unknownServices } from
  "./lib/door-scan-pool.mjs";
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
  from "./lib/door-scan-pool.mjs";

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

// ---- item 6: a render carries the id of its pool-carrying plan call ----
import { gatedCommand } from "./lib/usage.mjs";

const VOICE = "https://api.elevenlabs.io/v1/text-to-speech/v1";
const say = () => JSON.stringify({ text: "Fresh bread, daily.",
  model_id: "eleven_v4" });

async function plan(j) {
  let id;
  await j.run(async () => {
    const a = await gatedCommand({ provider: "anthropic", model:
      "claude-sonnet-5-6", estimateUsd: 0.01 }, async () => ({ costUsd:
      0.001, units: {}, requestId: "r", text: "Fresh bread, daily." }));
    id = a.callId;
  });
  return id;
}

function render(j, planId) {
  const real = globalThis.fetch;
  let sent = 0;
  globalThis.fetch = async () => { sent += 1; return new Response(
    new Uint8Array([73, 68, 51]), { status: 200, headers: {
      "content-type": "audio/mpeg", "character-cost": "19" } }); };
  const go = withUsage({ premake: OPEN,
    job: "INT-wdoor", step: "voice", role:
    "copywriter", root: j.root, service: "social-content",
  ...(planId ? { planId } : {}) }, () => gatedFetch(VOICE, { method:
    "POST", body: say() }));
  return go.finally(() => { globalThis.fetch = real; }).then(
    () => ({ sent }), (e) => ({ sent, e }));
}

test("a render with no plan id is refused, nothing sent", async () => {
  const j = job();
  j.root = path.dirname(path.dirname(j.dir));
  const r = await render(j, undefined);
  assert.match(String(r.e), /none was given/);
  assert.equal(r.sent, 0);
});

test("a render naming a call that is not a plan is refused", async () => {
  const j = job();
  j.root = path.dirname(path.dirname(j.dir));
  const r = await render(j, "no-such-call");
  assert.match(String(r.e), /not an answered call/);
  assert.equal(r.sent, 0);
});

test("a render naming a pool-carrying plan call goes, and files "
  + "the plan id", async () => {
  const j = job();
  j.root = path.dirname(path.dirname(j.dir));
  const id = await plan(j);
  assert.match(id, /^[0-9a-f-]{36}$/);
  fileRecord(speechRecord({ script: "Fresh bread, daily.",
    approval: approvedScript(j.dir, "Fresh bread, daily.") }));
  const r = await render(j, id);
  assert.equal(r.e, undefined, String(r.e));
  assert.equal(r.sent, 1);
  assert.equal(readUsageRaw(j.dir).at(-1).planId, id);
});

test("a render naming a call that carried no pool is refused", async () => {
  const j = job();
  j.root = path.dirname(path.dirname(j.dir));
  const id = await plan(j);
  const f = path.join(j.dir, "usage.jsonl");
  fs.writeFileSync(f, fs.readFileSync(f, "utf8").split("\n").map((l) =>
    l.includes(id) ? l.replace(/"delivered":true/, '"delivered":false')
      : l).join("\n"));
  const r = await render(j, id);
  assert.match(String(r.e), /did not carry the pool/);
});

import { renderPortProblems, scanRenderPorts, RENDER_PORTS } from
  "./lib/door-scan-pool.mjs";
import { AUDIT_OPEN } from './lib/audit-hold.mjs';
import { config } from './lib/pre-make.mjs';
// the audit hold (5cm) opened in code: a stand-in is paid
const OPEN = { ...config(), [AUDIT_OPEN]: true };

test("the render ports are listed with a reason, and demand a plan id",
  () => {
    const root = path.join(path.dirname(new URL(import.meta.url).pathname),
      "..");
    assert.deepEqual(scanRenderPorts(root), []);
    assert.equal(Object.keys(RENDER_PORTS).length, 3);
  });

test("planted: a render port that takes no plan id is named", () => {
  const f = "packages/media-gen/src/fal-run.ts";
  assert.equal(renderPortProblems(f, "export async function runFalOp()"
    + " {}").length, 1);
  assert.equal(renderPortProblems(f, "const x = noPlan(c.planId);")
    .length, 0);
});

// ---- item 7: shared rules once, plus only the services in question ----
test("a sitting of one service carries about half of all six, the "
  + "shared rules once", () => {
  const all = ["website", "logo-and-identity", "social-content",
    "seo-geo", "social-campaigns", "ugc-photo-video"];
  const six = assemble("creative-director", undefined, { services: all });
  const one = assemble("creative-director", undefined,
    { service: "social-content" });
  console.log(`# sitting size: all six ${six.text.length}, one service `
    + `${one.text.length} characters`);
  assert.ok(one.text.length < six.text.length * 0.6);
  // a shared rule file is in the text once, whatever the services
  const heads = [...six.prefix.matchAll(/^### (\S+)$/gm)].map((m) => m[1]);
  assert.equal(new Set(heads).size, heads.length, "a file twice");
});
