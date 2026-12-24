// The owner, 24 December: a call the vendor never accepted is a try, not a
// make; and two runs at once never buy the same thing.
import "./lib/order-testkit.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { falCall, MESH } from "./lib/asset-3d/photo-model.mjs";
import { guidelinesOf } from "./lib/plan-guidelines.mjs";
import { openGate } from "./lib/pre-make.mjs";
import { generate } from "./lib/gen-loop.mjs";
import { locked } from "./lib/gen-loop-lock.mjs";
import { config, fakeModel, job } from "./lib/gen-loop-testkit.mjs";
import { neverAccepted } from "./lib/usage-watch.mjs";
import { jobDir, readUsage, withUsage, writeCap } from "./lib/usage.mjs";
import { AUDIT_OPEN } from './lib/audit-hold.mjs';
import { config as gates } from './lib/pre-make.mjs';
// the audit hold (5cm) opened in code: a stand-in is paid
const OPEN = { ...gates(), [AUDIT_OPEN]: true };

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), "tries-"));
const seat = fakeModel({ review: (c) => JSON.stringify({ adjustments: [],
  checked: c.segments.map((s) => ({ segment: s.id, reason: "read" })) }) });
const made = { content: "made", model: "m", route: "fal",
  files: [{ name: "x.png", bytes: Buffer.from("x") }] };
const run = (shelf, render) => generate(job({ kind: "picture",
  madeBy: "gateway", premakeConfig: openGate(), shelf }),
{ config: config(false), model: seat, render });
const turnedAway = () => Object.assign(new Error("422 bad request"),
  { notAccepted: true });

test("three tries the vendor never accepted stop with its message; the "
  + "next run may try again", async () => {
  const shelf = { dir: temp(), take: true };
  let calls = 0;
  await assert.rejects(() => run(shelf, async () => { calls += 1;
    throw turnedAway(); }), /^Error: 422 bad request$/);
  assert.equal(calls, 3);
  const r = await run(shelf, async () => made);
  assert.deepEqual(r.record.makes.map((m) => m.n), [1]);
});

test("a try is not a make: the second go is make 1", async () => {
  let calls = 0;
  const r = await run({ dir: temp(), take: true }, async () => {
    if ((calls += 1) === 1) throw turnedAway();
    return made; });
  assert.deepEqual(r.record.makes.map((m) => m.n), [1]);
  assert.deepEqual(r.record.tries.map((t) => t.why), ["422 bad request"]);
});

test("accepted or unknown is a make; only a turning away is a try", () => {
  const line = (callId, outcome, status) => ({ callId, outcome, status,
    provider: "fal" });
  const e = new Error("x");
  assert.equal(neverAccepted(e, [line("a", "pending"),
    line("a", "error", 422)]), true);
  assert.equal(neverAccepted(e, [line("a", "ok", 200),
    line("b", "error", 422)]), false);
  assert.equal(neverAccepted(e, [line("a", "error", 503)]), false);
  assert.equal(neverAccepted(e, [line("a", "pending")]), false);
  assert.equal(neverAccepted(e, []), false);
  assert.equal(neverAccepted({ name: "UsageRefusal" }, []), true);
});

test("through the real gate: a vendor's 422 is not counted", async () => {
  const root = temp(), real = globalThis.fetch;
  const spend = process.env.MF_SPEND_ROOT;
  process.env.MF_SPEND_ROOT = temp();
  fs.mkdirSync(jobDir(root, "INT-try"), { recursive: true });
  writeCap(jobDir(root, "INT-try"), 5);
  let calls = 0;
  globalThis.fetch = async () => { calls += 1;
    return new Response("no such input", { status: 422 }); };
  try {
    const shelf = { dir: temp(), take: true };
    await assert.rejects(() => withUsage({ job: "INT-try", root,
      step: "t", role: "media-generation", premake: OPEN,
      service: "social-content",
      checklist: guidelinesOf().files },
    () => run(shelf, () => falCall(MESH, { input_image_url: "u" }))),
    /422 no such input/);
    assert.equal(calls, 3);
    assert.equal(readUsage(jobDir(root, "INT-try")).at(-1).status, 422);
  } finally {
    globalThis.fetch = real;
    if (spend === undefined) delete process.env.MF_SPEND_ROOT;
    else process.env.MF_SPEND_ROOT = spend;
  }
});

test("two processes at once buy the thing once", async () => {
  const dir = temp(), calls = path.join(temp(), "calls");
  const one = () => promisify(execFile)(process.execPath, ["--import",
    "tsx", "tools/fixtures/gen-loop-lock-run.mjs", dir, calls],
  { cwd: path.resolve(import.meta.dirname, "..") });
  const [a, b] = await Promise.all([one(), one()]);
  assert.equal(fs.readFileSync(calls, "utf8").trim().split("\n").length, 1);
  assert.match(a.stdout, /made once/);
  assert.match(b.stdout, /made once/);
});

test("a lock left by a dead run is stale", async () => {
  const file = path.join(temp(), "locks", "k.lock");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, "{}");
  const old = new Date(Date.now() - 3_600_000);
  fs.utimesSync(file, old, old);
  assert.equal(await locked(file, async () => "ran"), "ran");
  assert.ok(!fs.existsSync(file));
  fs.writeFileSync(file, JSON.stringify({ pid: 2 ** 22 + 1,
    host: os.hostname() }));
  assert.equal(await locked(file, async () => "ran"), "ran");
});
