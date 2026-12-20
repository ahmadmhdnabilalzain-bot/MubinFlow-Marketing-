// LEDGER 4sk: every model call goes through the one knowledge door.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { agentOf, assemble, checkOutput, DoorRefusal, packIds, REPO,
  RuleBreach } from "./lib/agent-door.mjs";
import { fileProblems, scan } from "./lib/door-scan.mjs";
import { gatedCommand, readUsageRaw, withUsage, writeCap } from
  "./lib/usage.mjs";

const roster = fs.readdirSync(path.join(REPO, "agents"));

/** A copy of the door's inputs, so a fault can be planted in it. */
function plant(fn) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "door-"));
  for (const f of ["org/agent-door.json", "org/mistakes-of-agents.json",
    "docs/standards/ui-bans.md", "docs/standards/logo-bans.md",
    "tools/lib/ambition-gate.mjs"]) {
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
