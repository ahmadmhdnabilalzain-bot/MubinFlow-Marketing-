// The prompt-cache guard (LEDGER 4vb): each planted break fails the
// check, the real wiring passes. The door's 7 second assembly is paid
// once, for the real-wiring test; the plants are text.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { boundaryProblems, callPathFiles, clockProblems, definers,
  layoutProblems, prefixProblems, requestProblems, serviceProblems,
  sourceProblems, ttlProblems } from "./lib/cache-check-static.mjs";
import { assemble } from "./lib/model-door.mjs";
import { analyse, prefixHash } from "./lib/cache-check-live.mjs";
import { CACHE_BOUNDARY, systemWith } from "./lib/prompt-cache.mjs";

const POOL = { segments: [{ id: "website/rules", sha: "aa" }] };
const RULES = { version: "v1", services: ["website"] };
let n = 0;
// seconds after 10:00:00 UAE on the day, as a usage line writes it
const at = (s) => new Date(Date.UTC(2026, 11, 20, 10, 0, s))
  .toISOString().replace("Z", "+04:00");
const call = (sec, cacheRead, extra = {}) => ({ at: at(sec),
  callId: `c${n += 1}`, job: "J", step: "s", role: "r",
  provider: "anthropic", model: "claude-sonnet-5-5", outcome: "ok",
  units: { tokensIn: 100_000, tokensOut: 5, cacheRead,
    cacheWrite: 100_000 - cacheRead }, pool: POOL, rules: RULES,
  ...extra });

test("a call path without the boundary fails; one that carries passes",
  () => {
    const planted = [{ name: "tools/planted-path.mjs", text:
      'import { gatedCommand } from "./lib/usage.mjs";\n'
      + "await gatedCommand({ system: 'role words', query: q }, run);" }];
    const bad = boundaryProblems(planted, ".", {});
    assert.equal(bad.length, 1);
    assert.match(bad[0], /planted-path.mjs.*boundary/);
    const ok = [{ name: "tools/ok-path.mjs", text: planted[0].text
      + "\nconst s = withKnowledge(system, k);" }];
    assert.deepEqual(boundaryProblems(ok, ".", {}), []);
  });

test("planted: a wrapper that lost the boundary fails its callers", () => {
  const caller = [{ name: "tools/x.mjs", text:
    "const s = doorSession(sdkSession(), {});" }];
  const lost = { doorSession: { name: "w.ts", text: "export function "
    + "doorSession() { return system; }" } };
  assert.match(boundaryProblems(caller, ".", lost).join(),
    /wrapper doorSession/);
  assert.match(boundaryProblems(caller, ".", {}).join(), /not found/);
  const kept = { doorSession: { name: "w.ts", text: "export function "
    + "doorSession() { return systemWith(k, s); }" } };
  assert.deepEqual(boundaryProblems(caller, ".", kept), []);
});

test("planted: a TTL that is not 1 hour fails", () => {
  assert.deepEqual(ttlProblems(), []);
  assert.match(ttlProblems({ ttl: "5m" }).join(), /"5m"/);
  assert.match(ttlProblems({ mark: { type: "ephemeral", ttl: "5m" } })
    .join(), /mark's ttl/);
  assert.match(ttlProblems({ env: {} }).join(), /1 hour cache/);
  const body = { system: [{ type: "text", text: "p", cache_control: {
    type: "ephemeral", ttl: "5m" } }] };
  assert.match(requestProblems(body).join(), /1 hour mark/);
});

test("planted: a date, an id or the task before the boundary fails", () => {
  const stable = "## Rules\nstable bytes";
  assert.deepEqual(prefixProblems(stable), []);
  assert.match(prefixProblems(`${stable}\ntoday 2026-12-20T10:15:00`)
    .join(), /clock time|date/);
  assert.match(prefixProblems(`${stable}\n9b2f3c1e-1a2b-4c3d-8e4f-5a6b7c8d`
    + "9e0f").join(), /an id/);
  assert.match(prefixProblems(stable, `${stable} the task`).join(),
    /differs between two calls/);
  const task = (k, system) => [k.prefix, system, CACHE_BOUNDARY, k.tail]
    .join("\n");
  assert.match(layoutProblems(task).join(), /before the boundary/);
  const none = (k, system) => `${k.prefix} ${system}`;
  assert.match(layoutProblems(none).join(), /no cache boundary/);
  assert.deepEqual(layoutProblems(systemWith), []);
});

test("planted: a clock in the door's source fails", () => {
  assert.deepEqual(sourceProblems(), []);
  const stamp = "const prefix = `Today is ${new Date().toISOString()}`;";
  assert.match(clockProblems("tools/lib/model-door.mjs", stamp).join(),
    /clock or a random/);
  assert.match(clockProblems("x.mjs", "const id = randomUUID();")
    .join(), /clock or a random/);
  assert.deepEqual(clockProblems("x.mjs", "// new Date( in a comment"), []);
});

test("a warm call that read 0 cache tokens fails the day", () => {
  const lines = [call(0, 0), call(120, 99_000), call(240, 0)];
  const r = analyse(lines, "2026-12-20");
  assert.equal(r.cold, 1);
  assert.equal(r.warm, 2);
  assert.equal(r.misses.length, 1);
  assert.match(r.problems.join(), /read 0 cache tokens/);
});

test("the day's read share under 90 per cent fails, 90 and over passes",
  () => {
    const low = analyse([call(0, 0), call(120, 80_000),
      call(240, 80_000)], "2026-12-20");
    assert.equal(low.misses.length, 0);
    assert.match(low.problems.join(), /share .* 80.0%/);
    const ok = analyse([call(0, 0), call(120, 95_000),
      call(240, 91_000)], "2026-12-20");
    assert.deepEqual(ok.problems, []);
    assert.equal(ok.saved, Math.round(0.9 * 186_000));
    assert.equal(ok.share, 186_000 / 200_000);
  });

test("cold calls are not held to a read: first, and after the TTL", () => {
  const r = analyse([call(0, 0), call(4000, 0)], "2026-12-20");
  assert.equal(r.cold, 2);
  assert.equal(r.warm, 0);
  assert.deepEqual(r.problems, []);
  const other = analyse([call(0, 0), call(120, 0, { pool: { segments: [{
    id: "website/rules", sha: "bb" }] } })], "2026-12-20");
  assert.equal(other.cold, 2, "another prefix is cold");
  const model = analyse([call(0, 0), call(120, 0, { model: "m2" })],
    "2026-12-20");
  assert.equal(model.cold, 2, "another model is cold");
});

test("a call filed beside another of its prefix is not judged", () => {
  const r = analyse([call(0, 0), call(5, 0)], "2026-12-20");
  assert.equal(r.unjudged, 1);
  assert.deepEqual(r.problems, []);
});

test("a call whose words broke a rule still counts: its cache was real",
  () => {
    const r = analyse([call(0, 0), call(120, 0, { outcome: "breach" })],
      "2026-12-20");
    assert.equal(r.warm, 1);
    assert.equal(r.misses.length, 1);
  });

test("lines with no pool record, other days, errors are left out", () => {
  const lines = [call(0, 0), call(120, 0, { pool: undefined }),
    call(240, 0, { outcome: "error" }), call(300, 0, { at: "2026-12-19"
      + "T10:00:00.000+04:00" }), call(360, 0, { provider: "fal" })];
  const r = analyse(lines, "2026-12-20");
  assert.equal(r.cold + r.warm, 1);
  assert.equal(r.unkeyed, 1);
  assert.equal(prefixHash(call(0, 0, { rules: undefined })), null);
});

const run = (args) => { try { return { code: 0, out: execFileSync(
  "node", ["tools/cache-check.mjs", ...args], { encoding: "utf8" }) };
} catch (e) { return { code: e.status, out: `${e.stdout}${e.stderr}` }; } };

test("the CLI: live passes with no calls, fails on a planted miss", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cache-check-"));
  const file = path.join(dir, "usage.jsonl");
  const put = (ls) => fs.writeFileSync(file, ls.map((l) =>
    JSON.stringify(l)).join("\n"));
  const live = () => run(["live", "--day", "2026-12-20", "--root", dir,
    "--only-roots"]);
  put([]);
  assert.equal(live().code, 0);
  put([call(0, 0), call(120, 0)]);
  const bad = live();
  assert.equal(bad.code, 1);
  assert.match(bad.out, /FAIL .*read 0 cache tokens/);
  put([call(0, 0), call(120, 98_000)]);
  const ok = live();
  assert.equal(ok.code, 0);
  assert.match(ok.out, /read share 98.0%; cold 1, warm 1/);
  assert.equal(run(["nonsense"]).code, 2);
});

test("planted: a file with a call site, found by the finder, fails", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "cache-root-"));
  fs.mkdirSync(path.join(root, "tools"));
  fs.writeFileSync(path.join(root, "tools", "planted.mjs"),
    'import { gatedCommand } from "./lib/usage.mjs";\n'
    + "export const ask = (q) => gatedCommand({ query: q, system: s }, r);\n");
  const files = callPathFiles(root);
  assert.deepEqual(files.map((f) => f.name), ["tools/planted.mjs"]);
  assert.match(boundaryProblems(files, root, {}).join(), /planted.mjs/);
});

test("the real wiring: every call path passes the boundary check", () => {
  assert.ok(callPathFiles().length > 10, "the finder sees the paths");
  assert.ok(definers().doorSession && definers().marketingMeteredSeat);
  assert.deepEqual(boundaryProblems(callPathFiles()), []);
});

test("the real door: one service's prefix and request pass", () => {
  const twin = assemble("copywriter", undefined, { service: "website",
    query: "another task entirely" });
  assert.deepEqual(serviceProblems("website", undefined, twin), []);
});
