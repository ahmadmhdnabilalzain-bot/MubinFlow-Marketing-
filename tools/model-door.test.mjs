// LEDGER 4sk: every model call goes through the one knowledge door.
import test from "node:test";
import { plantBrief } from "./lib/brief-fixture.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { agentOf, assemble, checkOutput, DoorRefusal, packIds, registry,
  REPO, RuleBreach } from "./lib/model-door.mjs";
import { fileProblems, scan } from "./lib/door-scan.mjs";
import { gatedCommand, readUsageRaw, withUsage, writeCap } from
  "./lib/usage.mjs";

const roster = fs.readdirSync(path.join(REPO, "agents"));

/** A copy of the door's inputs, so a fault can be planted in it. */
function plant(fn) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "door-"));
  for (const f of ["org/model-door.json", "org/mistakes-of-agents.json",
    "docs/standards/ui-bans.md", "tools/lib/ambition-gate.mjs"]) {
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
  assert.match(fileProblems("tools/y.mjs", bad)[0], /never puts/);
  assert.deepEqual(fileProblems("tools/y.mjs", "gatedCommand(s, "
    + "async (k) => ask(withKnowledge(sys, k)));"), []);
});

function job(role) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "doorjob-"));
  const dir = path.join(root, "internal", "INT-door");
  fs.mkdirSync(dir, { recursive: true });
  plantBrief(root, "o-door");
  writeCap(dir, 1);
  const ctx = { job: "INT-door", step: "s", role, root, order: "o-door" };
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
    assert.match(sent.system, /You judge\./);
    assert.match(sent.system, /Banned UI, UX and visual patterns/);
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

test("planted: a chat agent that runs the SDK past the door is found",
  () => {
    const raw = 'import { query } from "@anthropic-ai/claude-agent-sdk";\n'
      + "export const see = () => query({ prompt: 'x' });\n";
    assert.match(fileProblems("apps/web/src/server/see.ts", raw).join(),
      /outside the door/);
    const ok = raw + "gatedCommand({}, async (k) => k.text);\n";
    assert.deepEqual(fileProblems("apps/web/src/server/see.ts", ok), []);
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
  assert.match(see, /k\.text/);
});
