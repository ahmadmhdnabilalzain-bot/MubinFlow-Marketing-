process.env.MF_USAGE_SERVICE ??= 'website';
// LEDGER 4tp, 4tr: guidelines are checked before making; nothing is spent
// on a plan that would be refused.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { assertPremake, config, PremakeRefusal, premake } from
  "./lib/pre-make.mjs";
import { gatedCommand, gatedFetch, readUsageRaw, withUsage, writeCap } from
  "./lib/usage.mjs";
import { buildMaker } from "./lib/website-build-maker.mjs";
import { makeCommand } from "./lib/visual-flow-make.mjs";

const live = { ...config(), visualMaking: { paused: false } };
const paused = { ...config(), visualMaking: { paused: true } };
const rules = (plan, cfg = live) => premake(plan, { config: cfg })
  .map((r) => r.rule);
const GOOD = "gateway-picture+image-to-3d+blender-clean";
const CL = live.requiredGuidelines;

test("the pause switch is one value in org/pre-make.json (4tr)", () => {
  const c = config();
  assert.equal(typeof c.visualMaking.paused, "boolean");
  assert.match(c.visualMaking.flippedBy, /lead/);
  assert.equal(c.visualMaking.paused, false, "open since 4vp");
  assert.deepEqual(rules({ kind: "pictures", madeBy: "gateway",
    checklist: CL }, c), []);
});

test("a visual plan is refused while 4tr stands, a text plan is not", () => {
  assert.deepEqual(rules({ kind: "pictures", madeBy: "gateway",
    checklist: CL }, paused), ["4tr"]);
  assert.deepEqual(rules({ kind: "pictures", madeBy: "gateway",
    checklist: CL }), []);
  assert.deepEqual(rules({ kind: "client-brief", madeBy: "agent-flow" },
    paused), []);
});

test("planted: banned paths are refused", () => {
  for (const madeBy of ["code-drawn-3d", "procedural-shapes", "raw-fal",
    "raw-gemini", "stock", "rival-capture", "three.js primitives"]) {
    assert.ok(rules({ kind: "models-3d", madeBy }).includes("banned-path"),
      madeBy);
  }
});

test("planted: 3D models only by the approved path", () => {
  assert.deepEqual(rules({ kind: "models-3d", madeBy: GOOD,
    checklist: CL }), []);
  assert.ok(rules({ kind: "models-3d", madeBy: "hand-modelled" })
    .includes("approved-path"));
});

test("planted: LIB-3a's ten rejected primitive models are refused", () => {
  const ids = ["lipstick-plinth", "candle-jar-plinth", "attar-bottle-plinth",
    "shopping-bag-plinth", "coffee-bag-plinth", "smartwatch-round",
    "desktop-monitor", "pos-terminal", "headphones-stand",
    "mirrorless-camera"];
  for (const id of ids) {
    const r = rules({ kind: "models-3d", madeBy: "procedural-shapes",
      prompt: id });
    assert.ok(r.includes("banned-path") && r.includes("approved-path"), id);
  }
});

test("planted: rival, capture and stock inputs are refused", () => {
  for (const i of [{ kind: "rival", source: "x" }, { kind: "capture" },
    { kind: "stock" }, { source: "https://horizonx.so/a.png" }]) {
    assert.ok(rules({ kind: "pictures", madeBy: "gateway", inputs: [i] })
      .includes("input"), JSON.stringify(i));
  }
});

test("planted: prompts that break the ui-bans are refused", () => {
  const p = (prompt) => rules({ kind: "pictures", madeBy: "gateway",
    prompt });
  assert.ok(p("a neon sign on a wall").includes("neon"));
  assert.ok(p("a stock photo of a team").includes("stock"));
  assert.ok(p("a rocket 🚀 icon").includes("emoji"));
  assert.ok(!p("on a pure black background").includes("void-colour"));
  assert.ok(p("a poster that says مرحبا").includes("arabic-in-picture"));
  assert.deepEqual(rules({ kind: "pictures", madeBy: "gateway", checklist:
    CL, prompt: "a ceramic vase on a warm paper backdrop" }), []);
});

test("planted: no brief checklist, no making", () => {
  const plan = { kind: "models-3d", madeBy: GOOD };
  assert.deepEqual(rules(plan), ["checklist"]);
  assert.deepEqual(rules({ ...plan, checklist: CL.slice(1) }),
    ["checklist"]);
  assert.deepEqual(rules({ ...plan, checklist: CL }), []);
});

test("website and SEO plans use the one SEO plan rule set", () => {
  const piece = (over) => ({ id: "home", text: "t", facts: [{ claim: "c",
    source: "client-file" }], prices: [], offSite: [], ...over });
  const plan = (p) => ({ kind: "website", madeBy: "agent-flow",
    checklist: CL, pieces: [p] });
  assert.deepEqual(rules(plan(piece({}))), []);
  assert.deepEqual(rules(plan(piece({ facts: [{ claim: "We are the best",
    source: "guess" }] }))), ["seo-plan"]);
  assert.deepEqual(rules(plan(piece({ prices: [{ amount: 99, currency:
    "AED", releasedBy: "agent" }] }))), ["seo-plan"]);
  assert.deepEqual(rules({ kind: "pictures", madeBy: "gateway",
    checklist: CL, pieces: [{ facts: [{ source: "guess" }] }] }), []);
});

function job() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "premake-"));
  const dir = path.join(root, "internal", "INT-gate");
  fs.mkdirSync(dir, { recursive: true });
  writeCap(dir, 1);
  return { dir, ctx: { job: "INT-gate", step: "s", role: "generation-"
    + "specialist", root } };
}

test("a paused picture call never reaches the network, and files none",
  async () => {
    const j = job();
    const real = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = async () => { calls++; return new Response("{}"); };
    try {
      await assert.rejects(withUsage({ ...j.ctx, premake: paused }, () =>
        gatedFetch("https://queue.fal.run/google/nano-banana-3", { method:
          "POST", body: JSON.stringify({ prompt: "a vase" }) })),
      PremakeRefusal);
    } finally { globalThis.fetch = real; }
    assert.equal(calls, 0);
    assert.deepEqual(readUsageRaw(j.dir), []);
  });

test("a picture call with a banned prompt is refused before the call",
  async () => {
    const j = job();
    const real = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = async () => { calls++; return new Response("{}"); };
    try {
      await assert.rejects(withUsage({ ...j.ctx, premake: live }, () =>
        gatedFetch("https://queue.fal.run/google/nano-banana-3", { method:
          "POST", body: JSON.stringify({ prompt: "a neon sign" }) })),
      /neon|premake/);
    } finally { globalThis.fetch = real; }
    assert.equal(calls, 0);
  });

test("a command whose plan is refused is never run", async () => {
  const j = job();
  let ran = 0;
  await assert.rejects(withUsage({ ...j.ctx, role: "copywriter" }, () =>
    gatedCommand({ provider: "anthropic", model: "claude-sonnet-5-6",
      estimateUsd: 0.01, plan: { kind: "models-3d", madeBy:
        "procedural-shapes" } }, async () => { ran++; return {
      costUsd: 0 }; })), PremakeRefusal);
  assert.equal(ran, 0);
  assert.deepEqual(readUsageRaw(j.dir), []);
});

test("the website build maker asks no model while paused", async () => {
  let asked = 0;
  const maker = buildMaker({ premake: paused, live: true, ask: async () => {
    asked++; return { text: "x" };
  }, read: () => { asked++; return {}; } });
  const out = await maker({ order: "o", jobNumber: "INT-x" });
  assert.equal(out.ok, false);
  assert.equal(out.code, "render-refused");
  assert.match(out.message, /paused/);
  assert.equal(asked, 0);
});

test("the visual-flow make step refuses a visual artifact while paused",
  async () => {
    let read = 0;
    const said = [];
    const log = console.log;
    console.log = (m) => said.push(String(m));
    try {
      await makeCommand("order.json", "website-concept", {},
        { premake: paused, read: () => { read++; return {}; } });
    } finally { console.log = log; }
    assert.equal(process.exitCode, 1);
    process.exitCode = 0;
    assert.equal(read, 0);
    assert.match(said.join(" "), /REFUSED 4tr/);
  });

test("the library mode no longer builds procedural models", () => {
  let err = "";
  try {
    execFileSync("node", ["tools/asset-3d.mjs", "build"], { stdio:
      "pipe" });
  } catch (e) { err = String(e.stderr); }
  assert.match(err, /premake refused/);
  assert.match(err, /banned|approved|procedural/);
});

test("assertPremake names every refusal", () => {
  try {
    assertPremake({ kind: "models-3d", madeBy: "procedural-shapes" },
      { config: live });
    assert.fail("no refusal");
  } catch (e) {
    assert.ok(e instanceof PremakeRefusal);
    assert.ok(e.refusals.length >= 2);
  }
});

test("planted: no environment variable lifts the pause (4tr)", () => {
  for (const env of [{ VITEST: "1" }, { NODE_TEST_CONTEXT: "child-v8" },
    { VITEST: "1", NODE_TEST_CONTEXT: "child-v8", CI: "1" }]) {
    const out = execFileSync("node", ["tools/fixtures/premake-env.mjs"],
      { env: { ...process.env, ...env }, encoding: "utf8" });
    assert.deepEqual(JSON.parse(out.trim().split("\n").at(-1)),
      { outcome: "PremakeRefusal", network: 0 }, JSON.stringify(env));
  }
});

test("an injected gate config lifts it, in code only", async () => {
  const { injectGate, openGate } = await import("./lib/pre-make.mjs");
  injectGate(openGate());
  try {
    assert.deepEqual(premake({ kind: "pictures", madeBy: "gateway" }), []);
  } finally { injectGate(null); }
  assert.ok(premake({ kind: "pictures", madeBy: "gateway" }).length > 0);
});

test("make with no arguments prints usage and exits 1", () => {
  let out = "";
  let code = 0;
  try {
    out = execFileSync("node", ["tools/visual-flow.mjs", "make"],
      { encoding: "utf8" });
  } catch (e) { code = e.status; out = String(e.stdout); }
  assert.equal(code, 1);
  assert.match(out, /usage: node tools\/visual-flow\.mjs make/);
});

/** Not a test by name, and allowed to open the gate: path, then why. */
const MAY_OPEN = {
  'tools/lib/lost-cut-run.mjs':
    'the run the lost-cut walks kill: stand-in makers, nothing paid',
  'tools/lib/save-first-run.mjs':
    'the run the save-first tests watch: stand-in fetch, nothing paid',
  'tools/lib/judge-probe-job.mjs':
    'a stand-in probe: it makes nothing and calls no real model',
  'tools/talk-probes/make-judge-take.mjs':
    'a stand-in walk a test runs: scripted model, nothing paid',
  'tools/lib/paid-kill-roads.mjs':
    'the roads the paid-kill tests run: stand-in makers, nothing paid',
};

test('planted: only tests open the gate in code (4tr)', () => {
  const bad = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (['node_modules', '.git', 'jobs', '.next'].includes(e.name)) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      if (!/\.(mjs|ts|js)$/.test(e.name)) continue;
      if (/\.test\.|gate-testkit|make-testkit|pre-make\./.test(p)) continue;
      const rel = path.relative(path.join(import.meta.dirname, '..'), p);
      if (/(^|\/)tests?\//.test(rel) || /fixtures/.test(rel)) continue;
      if (MAY_OPEN[rel]) continue;
      const t = fs.readFileSync(p, 'utf8');
      if (/injectGate|openGate|gate-testkit/.test(t)) bad.push(p);
    }
  };
  const root = path.join(import.meta.dirname, '..');
  for (const d of ['tools', 'packages', 'apps', 'scripts', 'lab']) {
    const at = path.join(root, d);
    if (fs.existsSync(at)) walk(at);
  }
  assert.deepEqual(bad, []);
  // no allowed path outlives the opening it was allowed for
  for (const f of Object.keys(MAY_OPEN)) {
    assert.match(fs.readFileSync(path.join(root, f), 'utf8'), /openGate/);
  }
});
