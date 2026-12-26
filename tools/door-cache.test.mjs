// The prompt cache (LEDGER 4tz): the system text of a role's calls is
// the same bytes every time, so the API reuses the 150 thousand tokens
// of rules; what changes per call (the retrieved passages) rides in the
// message, after the cached part.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { claudeAsk } from "./lib/claude-ask.mjs";
import { assemble, withKnowledge, withPassages } from "./lib/model-door.mjs";
import { writeCap, withUsage } from "./lib/usage.mjs";
import { tempDir } from "./lib/cards-test-kit.mjs";

const dir = tempDir("door-cache-");
const bin = path.join(dir, "bin");
const seen = path.join(dir, "seen");
fs.mkdirSync(bin);
fs.mkdirSync(seen);
// a stand-in command: files the system text it was given and the message
fs.writeFileSync(path.join(bin, "claude"), `#!/usr/bin/env node
const fs = require("fs");
const a = process.argv.slice(2);
const at = (f) => a.indexOf(f);
const sys = at("--system-prompt-file") >= 0
  ? fs.readFileSync(a[at("--system-prompt-file") + 1], "utf8")
  : a[at("--system-prompt") + 1] ?? "";
let inp = "";
process.stdin.on("data", (d) => (inp += d));
process.stdin.on("end", () => {
  const n = fs.readdirSync(${JSON.stringify(seen)}).length;
  fs.writeFileSync(${JSON.stringify(seen)} + "/" + n + ".json",
    JSON.stringify({ sys, inp }));
  console.log(JSON.stringify({ type: "result", result: "ok",
    total_cost_usd: 0.01, session_id: "s", modelUsage:
    { "claude-sonnet-5-6": {} }, usage: { input_tokens: 5,
      output_tokens: 5, cache_read_input_tokens: n ? 150000 : 0,
      cache_creation_input_tokens: n ? 0 : 150000 } }));
});
`, { mode: 0o755 });
process.env.PATH = `${bin}${path.delimiter}${process.env.PATH}`;
process.env.MF_JOBS_ROOT = path.join(dir, "jobs");
process.env.MF_WARM_FILE = path.join(dir, "warm.json");
const job = path.join(process.env.MF_JOBS_ROOT, "internal", "INT-cache");
writeCap(job, 100);

const ctx = (role, step) => ({ job: "INT-cache", step, role,
  service: "logo-and-identity" });
const ask = (role, step, task) => withUsage(ctx(role, step), () =>
  claudeAsk({ model: "claude-sonnet-5-6", system: "You answer.", task,
    work: "draft" }));
const read = (n) => JSON.parse(fs.readFileSync(path.join(seen,
  `${n}.json`), "utf8"));

test("planted: two calls of a role carry identical system bytes", async () => {
  await ask("logo-designer", "t1", "Five routes for a bakery logo: a shop "
    + "sign, wordmark, rounds and hand-over.");
  await ask("logo-designer", "t2", "Show the revision rounds and the "
    + "colour plan for the same bakery logo, with a size test sheet.");
  const [a, b] = [read(0), read(1)];
  assert.ok(a.sys.length > 100_000);
  assert.equal(a.sys, b.sys);
  assert.ok(Buffer.from(a.sys).equals(Buffer.from(b.sys)));
  assert.notEqual(a.inp, b.inp);
});

test("the passages are in the message, never in the system text", async () => {
  const [a, b] = [read(0), read(1)];
  for (const x of [a, b]) {
    assert.ok(x.inp.includes("## Passages of your service's pool"));
    assert.ok(!x.sys.includes("## Passages of your service's pool"));
  }
  const ids = (s) => [...s.matchAll(/### (skills\/\S+#L\d+-\d+)/g)]
    .map((m) => m[1]);
  assert.ok(ids(a.inp).length > 0 && ids(b.inp).length > 0);
  assert.notDeepEqual(ids(a.inp), ids(b.inp));
});

test("the usage line records the cache read and write tokens", () => {
  const lines = fs.readFileSync(path.join(job, "usage.jsonl"), "utf8")
    .trim().split("\n").map(JSON.parse)
    .filter((l) => l.outcome === "ok");
  assert.equal(lines.length, 2);
  assert.equal(lines[0].units.cacheWrite, 150000);
  assert.equal(lines[0].units.cacheRead, 0);
  assert.equal(lines[1].units.cacheRead, 150000);
  assert.equal(lines[1].units.cacheWrite, 0);
});

test("the door: only the passages differ between two queries", () => {
  const base = { service: "logo-and-identity" };
  const a = assemble("logo-designer", undefined, { ...base,
    query: "five routes for a bakery logo sign wordmark" });
  const b = assemble("logo-designer", undefined, { ...base,
    query: "revision rounds colour plan size test sheet" });
  assert.equal(withKnowledge("S", a), withKnowledge("S", b));
  assert.equal(a.prefix, b.prefix);
  assert.equal(a.tail, b.tail);
  assert.notEqual(a.passageBlock, b.passageBlock);
  assert.ok(withPassages("task", a).startsWith(a.passageBlock));
  assert.equal(withPassages("task", assemble("logo-designer", undefined,
    base)), "task");
});

test("the system text has no clock in it: same bytes on a later day", () => {
  const real = Date.now;
  const k1 = assemble("logo-designer", undefined, { service: "website" });
  Date.now = () => real() + 86_400_000 * 40;
  try {
    const k2 = assemble("logo-designer", undefined, { service: "website" });
    assert.equal(withKnowledge("S", k1), withKnowledge("S", k2));
  } finally { Date.now = real; }
});
