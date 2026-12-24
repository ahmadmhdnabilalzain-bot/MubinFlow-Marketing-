// The prompt cache holds on every call path (LEDGER 4tz, W-CACHE): the
// bytes before the cache mark are the same for every call of a service;
// a call path without the mark, or a usage line without the cache
// fields, fails. Each planted fault below must be caught.
import test from "node:test";
import assert from "node:assert/strict";
import { assemble, inject, withKnowledge } from "./lib/model-door.mjs";
import { fileProblems, scan } from "./lib/door-scan.mjs";
import { REPO } from "./lib/model-door.mjs";
import { useSpawn, spawnClaude } from "./lib/claude-spawn.mjs";
import { CACHE_BOUNDARY, CACHE_ENV, CACHE_TTL, cacheMarkProblems,
  claudeUnits, firstDifference, runUnits, sdkSystem, systemWith, unitsProblems,
  volatileIn }
  from "./lib/prompt-cache.mjs";

const SERVICES = ["website", "logo-and-identity", "social-content"];
const ROLES = ["account-manager", "logo-designer", "copywriter",
  "client-onboarding"];
const door = (role, service, query = "x") => assemble(role, undefined,
  { service, query });

test("the prefix is the same bytes for every role of a service", () => {
  for (const service of SERVICES) {
    const [a, ...rest] = ROLES.map((r) => door(r, service));
    assert.ok(a.prefix.length > 100_000);
    for (const b of rest) assert.equal(firstDifference(a.prefix,
      b.prefix), -1, `${service}: roles differ before the mark`);
    assert.deepEqual(volatileIn(a.prefix), []);
  }
});

test("planted: a varying byte in the prefix is found and named", () => {
  const a = door("account-manager", "website").prefix;
  const at = Math.floor(a.length / 2);
  const b = a.slice(0, at) + "~" + a.slice(at + 1);
  assert.equal(firstDifference(a, b), Buffer.byteLength(a.slice(0, at)));
  assert.equal(firstDifference(a, `${a}!`), Buffer.byteLength(a));
  const clocked = `${a}\nbuilt 2026-12-20T10:15:00Z`;
  assert.match(volatileIn(clocked).join(), /clock time/);
  const id = `${a}\n9b2f3c1e-1a2b-4c3d-8e4f-5a6b7c8d9e0f`;
  assert.match(volatileIn(id).join(), /an id/);
});

test("the order's brief and passages come after the cache mark", () => {
  const a = door("account-manager", "website", "one thing");
  const b = door("copywriter", "website", "another thing entirely");
  assert.equal(firstDifference(a.prefix, b.prefix), -1);
  assert.ok(a.text.startsWith(a.prefix));
  assert.ok(!a.prefix.includes("## Passages of your service's pool"));
});

test("an Anthropic request carries the 1 hour mark on the prefix", () => {
  const k = door("account-manager", "website");
  const body = JSON.stringify({ model: "claude-sonnet-5-5",
    system: "You answer.", messages: [] });
  const one = inject("anthropic", body, k);
  assert.equal(one.delivered, true);
  assert.deepEqual(cacheMarkProblems(one.body), []);
  assert.equal(JSON.parse(one.body).system[0].cache_control.ttl,
    CACHE_TTL);
  const batch = inject("anthropic", JSON.stringify({ requests: [
    { custom_id: "a", params: { model: "claude-sonnet-5-5" } },
    { custom_id: "b", params: { model: "claude-sonnet-5-5" } }] }), k);
  assert.deepEqual(cacheMarkProblems(batch.body), []);
});

test("planted: a request whose prefix lost its mark fails", () => {
  const k = door("account-manager", "website");
  const { body } = inject("anthropic", JSON.stringify({
    model: "claude-sonnet-5-5", messages: [] }), k);
  const j = JSON.parse(body);
  delete j.system[0].cache_control;
  assert.match(cacheMarkProblems(j).join(), /no cache_control/);
  const second = { ...JSON.parse(body) };
  second.system = [second.system[1], second.system[0]];
  assert.equal(cacheMarkProblems(second).length, 1);
  assert.equal(cacheMarkProblems({ requests: [{ params: {} }] }).length, 1);
});

test("the scan: a path that files empty units fails, the code passes",
  () => {
    assert.deepEqual(scan(REPO), []);
    const bad = "import { gatedCommand } from './usage.mjs';\n"
      + "const knowledge = withKnowledge(s, k);\n"
      + "export const f = (query) => gatedCommand({ query }, async (k) =>"
      + " ({ costUsd: 1, units: {} }));\n";
    assert.match(fileProblems("tools/x.mjs", bad).join("\n"),
      /empty units/);
    assert.equal(fileProblems("tools/x.mjs", bad.replace("units: {}",
      "units: claudeUnits(u)")).some((p) => /empty units/.test(p)), false);
  });

test("a usage line must carry the cache read and write", () => {
  const line = { provider: "anthropic", outcome: "ok", step: "t",
    callId: "c1", units: claudeUnits({ input_tokens: 3,
      output_tokens: 4, cache_read_input_tokens: 100,
      cache_creation_input_tokens: 20 }) };
  assert.deepEqual(unitsProblems(line), []);
  assert.deepEqual(line.units, { tokensIn: 123, tokensOut: 4,
    cacheRead: 100, cacheWrite: 20 });
  assert.equal(unitsProblems({ ...line, units: { tokensIn: 5 } }).length, 2);
  assert.equal(unitsProblems({ ...line, units: {} }).length, 2);
  assert.deepEqual(unitsProblems({ ...line, provider: "fal", units: {} }),
    []);
});

test("a run's figures carry the cache write in tokens in", () => {
  assert.deepEqual(runUnits({ inputTokens: 2, outputTokens: 9,
    cachedTokens: 1000, cacheWriteTokens: 30 }), { tokensIn: 1032,
    tokensOut: 9, cacheRead: 1000, cacheWrite: 30 });
  assert.equal(claudeUnits({ cache_creation: {
    ephemeral_1h_input_tokens: 7 } }).cacheWrite1h, 7);
});

test("every Claude process starts with the 1 hour cache on", () => {
  let got;
  useSpawn((cmd, args, opts) => {
    got = opts;
    return { on() {}, stdout: { on() {} }, stderr: { on() {} } };
  });
  try { spawnClaude(["-p", "--model",
    "claude-sonnet-5-6"], {}); } finally { useSpawn(null); }
  assert.equal(got.env.ENABLE_PROMPT_CACHING_1H, "1");
  assert.deepEqual(CACHE_ENV, { ENABLE_PROMPT_CACHING_1H: "1" });
});

test("two roles of a service differ only after the cache boundary", () => {
  const a = door("account-manager", "website");
  const b = door("copywriter", "website");
  const x = withKnowledge("You are the account manager.", a);
  const y = withKnowledge("You write the copy, in short lines.", b);
  const at = firstDifference(x, y);
  const cut = Buffer.byteLength(`${a.prefix}\n${CACHE_BOUNDARY}\n`);
  assert.ok(at >= cut, "the roles' words came before the boundary");
  assert.ok(x.startsWith(`${a.prefix}\n${CACHE_BOUNDARY}\n`));
  assert.ok(x.endsWith(a.tail));
  assert.equal(x, systemWith(a, "You are the account manager."));
});

test("planted: a role's words before the boundary are caught", () => {
  const a = door("account-manager", "website");
  const bad = (role) => `${role}\n${a.prefix}\n${CACHE_BOUNDARY}\n${a.tail}`;
  const at = firstDifference(bad("A"), bad("B"));
  assert.ok(at < Buffer.byteLength(a.prefix));
  const good = (role) => withKnowledge(role, a);
  assert.ok(firstDifference(good("A"), good("B"))
    >= Buffer.byteLength(a.prefix));
});

test("marks, in order: pool, role, order; bytes before each match", () => {
  const k1 = { ...door("account-manager", "website"), order: "ORDER ONE" };
  const k2 = { ...door("copywriter", "website"), order: "ORDER TWO" };
  const sys = (k, own) => JSON.parse(inject("anthropic", JSON.stringify({
    model: "claude-sonnet-5-5", system: own, messages: [] }), k).body)
    .system;
  const a = sys(k1, "role A words"); const b = sys(k2, "role B words");
  assert.deepEqual(a.map((x) => !!x.cache_control),
    [true, true, false, true]);
  assert.equal(a[0].text, b[0].text, "the pool differs between roles");
  assert.notEqual(a[1].text, b[1].text);
  assert.equal(a[3].text, "ORDER ONE");
  assert.equal(a[0].cache_control.ttl, CACHE_TTL);
});

test("planted: a pool byte that differs between two calls fails", () => {
  const k1 = door("account-manager", "website");
  const k2 = { ...k1, prefix: k1.prefix.replace("Rules", "Rulez") };
  const sys = (k) => JSON.parse(inject("anthropic", JSON.stringify({
    model: "claude-sonnet-5-5", messages: [] }), k).body).system[0].text;
  assert.notEqual(firstDifference(sys(k1), sys(k2)), -1);
  assert.equal(firstDifference(sys(k1), sys(door("logo-designer",
    "website"))), -1);
});

test("two orders of a service share the pool, not the brief", () => {
  const a = door("copywriter", "website");
  const b = { ...a, order: "another order's brief" };
  assert.equal(firstDifference(withKnowledge("S", a).split(
    CACHE_BOUNDARY)[0], withKnowledge("S", b).split(CACHE_BOUNDARY)[0]),
  -1);
});

test("the SDK gets the pool, the boundary and the rest as blocks", () => {
  const a = door("account-manager", "website");
  const x = sdkSystem(withKnowledge("Role A.", a));
  const y = sdkSystem(withKnowledge("Role B.", door("copywriter",
    "website")));
  assert.equal(x.length, 3);
  assert.equal(x[1], CACHE_BOUNDARY);
  assert.equal(x[0], y[0]);
  assert.notEqual(x[2], y[2]);
  assert.equal(sdkSystem("plain"), "plain");
});
