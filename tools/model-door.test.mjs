// LEDGER 4sk: every model call goes through the one knowledge door.
import test from "node:test";
import { plantBrief } from "./lib/brief-fixture.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { agentOf, assemble as assembleRaw, checkOutput, DoorRefusal,
  packIds, registry,
  withKnowledge,
  REPO, RuleBreach } from "./lib/model-door.mjs";
// every call names a service (4tz); the website carries every module
const assemble = (r, root, o) => assembleRaw(r, root,
  { service: 'website', ...o });
import { open as openSegment, SERVICES } from "./lib/knowledge-pool.mjs";
import { loadMap } from "./lib/pool-map.mjs";
import { fileProblems, scan } from "./lib/door-scan.mjs";
import { gatedCommand, readUsageRaw, withUsage, writeCap } from
  "./lib/usage.mjs";

process.env.MF_USAGE_SERVICE ??= "website";
const roster = fs.readdirSync(path.join(REPO, "agents"));

/** A copy of the door's inputs, so a fault can be planted in it. */
function plant(fn) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "door-"));
  for (const f of ["org/model-door.json", "org/mistakes-of-agents.json",
    "docs/standards/ui-bans.md", "docs/standards/ui-bans-2.md",
    "docs/standards/ui-bans-3.md", "docs/standards/logo-bans.md",
    "docs/standards/card-bans.md", "docs/standards/seo-geo-bans.md",
    "docs/standards/seo-geo-answer-blocks.md",
    "skills/seo-specialist/checklists/seo-geo-rubric.md",
    "docs/standards/ui-bans-judge.md",
    "skills/creative-director/checklists/review-bar.md",
    "tools/lib/ambition-gate.mjs", "org/knowledge-map.json",
    "org/knowledge-pool.json",
    ...openSegment("website", "rules").files.map((x) => x.path),
    ...openSegment("website", "order-steps").files.filter((x) => x.inline)
      .map((x) => x.path)]) {
    fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true });
    fs.copyFileSync(path.join(REPO, f), path.join(d, f));
  }
  for (const a of ["copywriter", "creative-director"]) {
    fs.mkdirSync(path.join(d, "agents", a), { recursive: true });
    fs.copyFileSync(path.join(REPO, "agents", a, "agent.md"),
      path.join(d, "agents", a, "agent.md"));
  }
  const ids = new Set(["copywriter", "creative-director"].flatMap((a) =>
    packIds(REPO, a)));
  for (const p of ids) {
    fs.cpSync(path.join(REPO, "skills", p), path.join(d, "skills", p),
      { recursive: true });
  }
  fn(d);
  return d;
}

test("every roster agent assembles its packs and rules", () => {
  assert.equal(roster.length, 31);
  for (const a of roster) {
    const k = assemble(a);
    assert.equal(k.agent, a);
    assert.ok(k.packs.length > 0 && k.packs.every((p) => p.sha256));
    assert.ok(k.rules.version && k.rules.modules.length > 0);
  }
});

test("a design agent carries the UI bans, whole", () => {
  const k = assemble("creative-director");
  assert.ok(k.rules.modules.some((m) => m.id === "ui-bans"));
  assert.match(k.text, /Banned UI, UX and visual patterns/);
});

test("a role that is not a roster agent is refused", () => {
  assert.throws(() => agentOf("nobody"), DoorRefusal);
  assert.throws(() => assemble(undefined), DoorRefusal);
});

test("planted: a missing pack refuses the call", () => {
  const d = plant((r) => fs.rmSync(path.join(r, "skills", "compliance"),
    { recursive: true, force: true }));
  const only = fs.readFileSync(path.join(d, "agents/copywriter/agent.md"),
    "utf8");
  assert.match(only, /skills\/compliance/);
  assert.throws(() => assemble("copywriter", d), /pack compliance/);
});

test("planted: an empty pack card refuses the call", () => {
  const d = plant((r) => fs.writeFileSync(path.join(r,
    "skills/copywriter/SKILL.md"), ""));
  assert.throws(() => assemble("copywriter", d), DoorRefusal);
});

test("planted: an empty rules module refuses the call", () => {
  const d = plant((r) => fs.writeFileSync(path.join(r,
    "docs/standards/ui-bans.md"), "  \n"));
  assert.throws(() => assemble("creative-director", d),
    /ui-bans.*empty/);
});

test("planted: a missing rules file refuses the call", () => {
  const d = plant((r) => fs.rmSync(path.join(r,
    "org/mistakes-of-agents.json")));
  assert.throws(() => assemble("copywriter", d), DoorRefusal);
});

test("the scan finds no call site that bypasses the door", () => {
  assert.deepEqual(scan(REPO), []);
});

test("planted: a raw call to a model host is named", () => {
  const bad = 'const r = await fetch("https://api.anthropic.com/v1/messages");';
  assert.deepEqual(fileProblems("tools/x.mjs", bad), [
    "tools/x.mjs: calls a model host with a raw fetch, past the door"]);
  assert.deepEqual(fileProblems("tools/x.mjs", "spawnClaude(args);"),
    ["tools/x.mjs: starts the Claude command outside gatedCommand"]);
});

test("planted: a door call that never carries its knowledge", () => {
  const bad = "await gatedCommand({ provider: 'anthropic' }, "
    + "async () => ask(system));";
  assert.match(fileProblems("tools/y.mjs", bad).join(), /never puts/);
  assert.deepEqual(fileProblems("tools/y.mjs", "gatedCommand({ query: t "
    + "}, async (k) => ask(withKnowledge(sys, k)));"), []);
});

function job(role, service) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "doorjob-"));
  const dir = path.join(root, "internal", "INT-door");
  fs.mkdirSync(dir, { recursive: true });
  plantBrief(root, "o-door");
  writeCap(dir, 1);
  const ctx = { job: "INT-door", step: "s", role, root, order: "o-door",
    ...(service ? { service } : {}) };
  return { dir, run: (fn) => withUsage(ctx, fn) };
}

test("a call files its agent, pack hashes and rules version", async () => {
  const j = job("copywriter");
  let carried;
  await j.run(() => gatedCommand({ provider: "anthropic",
    model: "claude-sonnet-5-5", estimateUsd: 0.01 }, async (k) => {
    carried = k.text;
    return { costUsd: 0.001, units: {}, requestId: "r", text: "Big." };
  }));
  const lines = readUsageRaw(j.dir);
  assert.equal(lines.length, 2);
  for (const l of lines) {
    assert.equal(l.agent, "copywriter");
    assert.ok(l.packs.length > 5 && l.packs[0].sha256.length === 16);
    assert.match(l.rules.version, /^[0-9a-f]{12}$/);
  }
  assert.match(carried, /Your knowledge packs/);
});

test("a call on an order files the brief's hash on its line", async () => {
  const j = job("copywriter");
  await j.run(() => gatedCommand({ provider: "anthropic",
    model: "claude-sonnet-5-5", estimateUsd: 0.01 }, async () => ({
    costUsd: 0.001, units: {}, requestId: "r", text: "Big." })));
  const lines = readUsageRaw(j.dir);
  const hashes = new Set(lines.map((l) => l.briefHash));
  assert.equal(hashes.size, 1);
  const h = [...hashes][0];
  assert.match(h, /^[0-9a-f]{16,64}$/);
  for (const l of lines) {
    assert.equal(l.briefHash, l.brief.sha256);
    assert.equal(l.rulesVersion, l.rules.version);
  }
});

test("a call with no roster role is refused, unsent and logged", async () => {
  const j = job("not-an-agent");
  let sent = false;
  await assert.rejects(j.run(() => gatedCommand({ provider: "anthropic",
    model: "claude-sonnet-5-5", estimateUsd: 0.01 }, async () => {
    sent = true; return { costUsd: 0 };
  })), /door refused/);
  assert.equal(sent, false);
  const log = fs.readFileSync(path.join(j.dir, "door-refusals.jsonl"),
    "utf8");
  assert.match(log, /not-an-agent/);
});

test("planted breach: an output that breaks a carried rule is stopped",
  async () => {
    const j = job("copywriter");
    await assert.rejects(j.run(() => gatedCommand({ provider: "anthropic",
      model: "claude-sonnet-5-5", estimateUsd: 0.01 }, async (k) => ({
      costUsd: 0.001, units: {}, requestId: "r", text:
        "Since this is just a small shop, a simple basic site will do.",
      knew: k.agent }))), RuleBreach);
    const last = readUsageRaw(j.dir).at(-1);
    assert.equal(last.outcome, "breach");
    assert.ok(last.breach.length > 0);
  });

test("a clean output passes the judge for its rules", async () => {
  const k = assemble("copywriter");
  assert.deepEqual(await checkOutput(k, "Bakeries that sell out by 9am."),
    []);
});

test("an HTTP model call carries the door's text in its system part",
  async () => {
    const j = job("creative-director");
    const real = globalThis.fetch;
    let sent;
    globalThis.fetch = async (u, init) => {
      sent = JSON.parse(init.body);
      return new Response(JSON.stringify({ id: "m", model:
        "claude-sonnet-5-5", content: [{ type: "text", text: "Bold." }],
      usage: { input_tokens: 10, output_tokens: 5 } }), { status: 200,
      headers: { "content-type": "application/json" } });
    };
    try {
      const { gatedFetch } = await import("./lib/usage.mjs");
      await j.run(() => gatedFetch("https://api.anthropic.com/v1/messages",
        { method: "POST", body: JSON.stringify({ model:
          "claude-sonnet-5-5", max_tokens: 50, system: "You judge.",
        messages: [{ role: "user", content: "hi" }] }) }));
    } finally { globalThis.fetch = real; }
    const sys = JSON.stringify(sent.system);
    assert.match(sys, /You judge\./);
    assert.match(sys, /Banned UI, UX and visual patterns/);
    assert.deepEqual(sent.system[0].cache_control, { type: "ephemeral",
      ttl: "1h" });
    const l = readUsageRaw(j.dir).at(-1);
    assert.equal(l.agent, "creative-director");
    assert.equal(l.delivered ?? l.packs.length > 0, true);
  });

// ---- LEDGER 4su: the same rules and the same brief for every agent ----

const withBrief = (over) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "brief-"));
  plantBrief(root, "o-same", over);
  return root;
};

test("every agent carries the same rule set, not a slice", () => {
  const sets = roster.map((a) => assemble(a).rules.version);
  assert.equal(new Set(sets).size, 1);
});

test("planted: a rule module bound to some roles is a refused slice", () => {
  const d = plant((r) => {
    const f = path.join(r, "org/model-door.json");
    const j = JSON.parse(fs.readFileSync(f, "utf8"));
    j.modules[1].roles = ["creative-director"];
    fs.writeFileSync(f, JSON.stringify(j));
  });
  assert.throws(() => assemble("copywriter", d), /whole rule set/);
});

test("planted: no ui-bans module in the set is refused", () => {
  const d = plant((r) => {
    const f = path.join(r, "org/model-door.json");
    const j = JSON.parse(fs.readFileSync(f, "utf8"));
    j.modules = j.modules.filter((m) => m.id !== "ui-bans");
    fs.writeFileSync(f, JSON.stringify(j));
  });
  assert.throws(() => assemble("copywriter", d), /no ui-bans/);
});

test("a call on an order carries the signed brief in full", () => {
  const jobsRoot = withBrief();
  const k = assemble("web-developer", REPO, { order: "o-same", jobsRoot });
  assert.match(k.text, /The signed brief of order o-same/);
  assert.match(k.text, /a bakery site/);
  assert.match(k.brief.sha256, /^[0-9a-f]{64}$/);
  const other = assemble("copywriter", REPO, { order: "o-same", jobsRoot });
  assert.equal(other.brief.sha256, k.brief.sha256);
  assert.equal(other.rules.version, k.rules.version);
});

test("planted: an order with no brief refuses the call", () => {
  const jobsRoot = fs.mkdtempSync(path.join(os.tmpdir(), "nobrief-"));
  assert.throws(() => assemble("copywriter", REPO, { order: "o-none",
    jobsRoot }), /has no client brief/);
});

test("planted: an unsigned brief refuses the call", () => {
  const jobsRoot = withBrief({ envelope: { status: "draft" } });
  assert.throws(() => assemble("copywriter", REPO, { order: "o-same",
    jobsRoot }), /not signed/);
});

test("planted: a brief older than its latest amendment is refused", () => {
  const jobsRoot = withBrief({ amendments: [{ date: "2026-12-20" }] });
  assert.throws(() => assemble("copywriter", REPO, { order: "o-same",
    jobsRoot }), /older than its latest amendment/);
});

test("a brief amended after signing changes the hash", () => {
  const a = assemble("copywriter", REPO, { order: "o-same",
    jobsRoot: withBrief() });
  const b = assemble("copywriter", REPO, { order: "o-same",
    jobsRoot: withBrief({ amendments: [{ date: "2026-12-18",
      said: "more" }] }) });
  assert.notEqual(a.brief.sha256, b.brief.sha256);
});

test("the expected standards are all present (W-K lands the rest)", () => {
  const want = registry(REPO).expectedStandards;
  const missing = want.filter((f) => !fs.existsSync(path.join(REPO, f)));
  assert.deepEqual(missing, [], "standards not on this branch yet");
});

test("planted: a model session outside the door is named", () => {
  const bad = "const s = sdkSession(process.env.X);";
  assert.match(fileProblems("apps/web/src/server/x.ts", bad)[0],
    /outside doorSession/);
  assert.deepEqual(fileProblems("apps/web/src/server/x.ts",
    "const s = doorSession(sdkSession(), { estimateUsd: 1 });"), []);
});

test("a call that makes the brief may go without one, and says so", () => {
  const jobsRoot = fs.mkdtempSync(path.join(os.tmpdir(), "prebrief-"));
  const k = assemble("client-onboarding", REPO, { order: "o-new", jobsRoot,
    preBrief: true });
  assert.deepEqual(k.brief, { pending: true });
  assert.throws(() => assemble("client-onboarding", REPO, { order:
    "o-new", jobsRoot }), /has no client brief/);
});

import { rawHostProblems, scanRaw } from "./lib/door-scan.mjs";
import { proxyProblem } from "./lib/usage.mjs";

test("no file in the repository, lab and scripts included, calls a "
  + "fal or model host outside the gateway", () => {
  assert.deepEqual(scanRaw(REPO), []);
});

test("planted: a raw fal or Gemini call in lab or scripts is named", () => {
  const fal = 'await fetch("https://queue.fal.run/fal-ai/x", { method: '
    + '"POST" });';
  assert.deepEqual(rawHostProblems("lab/w-x/run.mjs", fal), [
    "lab/w-x/run.mjs: calls a fal or model host outside the usage "
    + "gateway"]);
  const g = 'fetch(`${R}/generativelanguage.googleapis.com/v1beta/m`)';
  assert.equal(rawHostProblems("packages/p/scripts/s.ts", g).length, 1);
  assert.deepEqual(rawHostProblems("lab/w-x/run.mjs", fal.replace(
    "fetch(", "gatedFetch(")), []);
});

test("fal without NODE_USE_ENV_PROXY is refused with a clear message", () => {
  const native = globalThis.fetch;
  const msg = proxyProblem("fal", { HTTPS_PROXY: "http://p:1" }, native);
  assert.match(msg, /NODE_USE_ENV_PROXY=1/);
  assert.equal(proxyProblem("fal", { HTTPS_PROXY: "http://p:1",
    NODE_USE_ENV_PROXY: "1" }, native), null);
  assert.equal(proxyProblem("fal", {}, native), null);
  assert.equal(proxyProblem("google", { HTTPS_PROXY: "x" }, native), null);
  assert.equal(proxyProblem("fal", { HTTPS_PROXY: "x" }, () => 1), null);
});

test("every chat agent and reader runs through the door", () => {
  const read = (f) => fs.readFileSync(path.join(REPO, f), "utf8");
  const people = read("apps/web/src/server/chat-people.ts");
  // each agent's session is the door's, never the bare SDK session
  const sessions = people.match(/session: [^,]*,/g) ?? [];
  assert.ok(sessions.length >= 3);
  for (const s of sessions) assert.match(s, /doorSession\(/);
  assert.doesNotMatch(people.replace(/doorSession\(\s*sdkSession\(\)/g,
    ""), /sdkSession\(/);
  // the file reader's model call is gated too
  const see = read("packages/intake-reader/src/sdk-see.ts");
  assert.match(see, /gatedCommand\(/);
  assert.match(see, /knowledgeSystem\(/);
});

test("planted: an SDK query outside the door is named", () => {
  const bad = 'import { query } from "@anthropic-ai/claude-agent-sdk";\n'
    + "const q = query({ prompt });";
  assert.match(fileProblems("packages/x/src/y.ts", bad)[0],
    /outside the door/);
  assert.deepEqual(fileProblems("packages/x/src/y.ts", bad
    + "\ngatedCommand(s, async (k) => k.text);"), []);
});

test("every expected standard is a module the door attaches", () => {
  const reg = registry(REPO);
  const files = reg.modules.flatMap((m) => m.files);
  for (const f of reg.expectedStandards) assert.ok(files.includes(f), f);
  const ids = new Set(SERVICES.flatMap((svc) => assemble("copywriter",
    REPO, { service: svc }).rules.modules.map((m) => m.id)));
  assert.deepEqual(reg.expectedStandards.map((f) => path.basename(f,
    ".md")).filter((id) => !ids.has(id)), []);
});

// ---- W-T6: the rules are a stable, cacheable prefix ----

test("the rules prefix is byte-identical for every agent and call", () => {
  const first = assemble("copywriter").prefix;
  assert.ok(first.length > 30_000);
  for (const a of roster) assert.equal(assemble(a).prefix, first, a);
  assert.equal(assemble("copywriter").prefix, first);
});

test("the rules come in the registry's order, every call", () => {
  const mine = new Set(loadMap(REPO).services.website.rules);
  const ids = registry(REPO).modules.map((m) => m.id)
    .filter((id) => mine.has(id));
  const k = assemble("web-developer");
  assert.deepEqual(k.rules.modules.map((m) => m.id), ids);
  const at = ids.filter((i) => k.prefix.includes(`\n### ${i}\n`)).map((i) =>
    k.prefix.indexOf(`\n### ${i}\n`));
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
});

test("the brief is the order's block after the pool and the packs", () => {
  const jobsRoot = withBrief();
  const a = assemble("copywriter", REPO, { order: "o-same", jobsRoot });
  const b = assemble("web-developer", REPO, { order: "o-same", jobsRoot });
  assert.equal(a.prefix, b.prefix);
  assert.doesNotMatch(a.prefix, /The signed brief of order/);
  assert.match(a.order, /The signed brief of order o-same/);
  assert.equal(a.order, b.order);
  assert.notEqual(a.tail, b.tail);
  assert.ok(a.text.endsWith(a.order));
});

test("planted: a rules block that changes order between calls differs", () => {
  const d = plant((r) => {
    const f = path.join(r, "org/model-door.json");
    const j = JSON.parse(fs.readFileSync(f, "utf8"));
    j.modules.reverse();
    fs.writeFileSync(f, JSON.stringify(j));
  });
  assert.notEqual(assemble("copywriter", d).prefix,
    assemble("copywriter").prefix);
});

test("the system text puts the prefix first and the packs last", () => {
  const k = assemble("copywriter");
  const s = withKnowledge("You write.", k);
  assert.ok(s.startsWith(k.prefix.trim()));
  assert.ok(s.endsWith(k.tail));
  assert.ok(s.indexOf("You write.") > k.prefix.length - 5);
});

// ---- LEDGER 4tz: the pool before every action ----

const call = (j) => j.run(() => gatedCommand({ provider: "anthropic",
  model: "claude-sonnet-5-5", estimateUsd: 0.01 }, async () => ({
  costUsd: 0.001, units: {}, requestId: "r", text: "Big." })));

test("a call with no service is refused before it runs", async () => {
  const keep = process.env.MF_USAGE_SERVICE;
  delete process.env.MF_USAGE_SERVICE;
  try {
    let ran = false;
    const j = job("account-manager");
    await assert.rejects(j.run(() => gatedCommand({ provider:
      "anthropic", model: "claude-sonnet-5-5", estimateUsd: 0.01 },
    async () => { ran = true; return { costUsd: 0, units: {} }; })),
    /no service/);
    assert.equal(ran, false);
  } finally { process.env.MF_USAGE_SERVICE = keep; }
});

test("the usage line carries the pool record: services, shas", async () => {
  const j = job("account-manager", ["website", "seo-geo"]);
  await call(j);
  for (const l of readUsageRaw(j.dir)) {
    assert.deepEqual(l.pool.services, ["website", "seo-geo"]);
    assert.deepEqual(l.pool.segments.map((x) => x.id), ["website/rules",
      "seo-geo/rules", "website/order-steps", "seo-geo/order-steps"]);
    assert.match(l.pool.segments[0].sha, /^[0-9a-f]{16}$/);
  }
});

test("planted: a usage context with no service is named by the scan", () => {
  const bad = "await withUsage({ job, step: 's', role: 'x' }, () => 1);";
  assert.match(fileProblems("tools/z.mjs", bad)[0], /without a service/);
  assert.deepEqual(fileProblems("tools/z.mjs", bad.replace("role",
    "service: 'website', role")), []);
});
