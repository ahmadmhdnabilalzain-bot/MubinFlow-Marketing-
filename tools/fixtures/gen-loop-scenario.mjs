#!/usr/bin/env node
// Live scenario of the generation loop (LEDGER 4ty, 4kg): the real
// seat command (tools/claude-seat.mjs), the real gateway and door, the
// real picture maker (tools/lib/social-pictures.mjs), with a fake
// model command (tools/lib/gen-loop-fake.mjs) and a fake render. It
// shows: (A) one text job and one picture job under the shipped hold
// stop at "review held (4ts)"; (B) with the hold flipped in a test
// config only, all five steps run and the record is whole.
//   node tools/fixtures/gen-loop-scenario.mjs
import fs from "node:fs";
import { unpausedGate } from "../lib/gen-loop-gate-testkit.mjs";
import os from "node:os";
import path from "node:path";
import { main } from "../claude-seat.mjs";
import { useSpawn } from "../lib/claude-spawn.mjs";
import { loopConfig } from "../lib/gen-loop-config.mjs";
import { assertDeliverable } from "../lib/gen-loop.mjs";
import { fakeClaude } from "../lib/gen-loop-fake.mjs";
import { makePicture } from "../lib/social-pictures.mjs";
import { writeCap } from "../lib/usage.mjs";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gen-loop-live-"));
process.env.MF_JOBS_ROOT = path.join(tmp, "jobs");
process.env.MF_CLAUDE_UNCAPPED_FILE = path.join(tmp, "uncapped.json");
fs.writeFileSync(process.env.MF_CLAUDE_UNCAPPED_FILE, JSON.stringify({
  CLAUDE_UNCAPPED_DURING_BUILD: true }));
const calls = [];
useSpawn(fakeClaude(calls));
const say = (s = "") => console.log(s);
// a test run: the stub segments, not the real pool (no real model is called)
const shipped = { ...loopConfig(), stubPool: loopConfig().testStubPool };
const flipped = { ...shipped, reviewHold: { held: false,
  rule: "4ts", note: "test config only" } };
const unpaused = unpausedGate();
const renders = [];
const render = async ({ prompt, stage }) => {
  renders.push(stage);
  const bytes = Buffer.from(`PNG(${stage}): ${prompt}`);
  return { content: bytes, files: [], note: `${stage} render` };
};

function textJob(name, config) {
  const dir = path.join(tmp, name);
  fs.mkdirSync(dir, { recursive: true });
  writeCap(path.join(process.env.MF_JOBS_ROOT, "internal", `INT-${name}`),
    100);
  const t = path.join(dir, "t.md");
  fs.writeFileSync(t, '{"message":"where is my logo zip?"}');
  const out = path.join(dir, "o.md");
  const argv = ["--model", "claude-sonnet-5-5", "--task", t, "--out", out,
    "--job", `INT-${name}`, "--step", "support-managing-director-r1",
    "--role", "managing-director", "--work", "reply",
    "--service", "social-content"];
  return { run: () => main(argv, { config }), out };
}

function show(title, out) {
  const rec = JSON.parse(fs.readFileSync(`${out}.loop.json`, "utf8"));
  say(`${title}`);
  say(`  status: ${rec.status}${rec.note ? ` (${rec.note})` : ""}`);
  say(`  pool: ${rec.service} / ${rec.pool.segments.map((s) =>
    `${s.id}@${s.sha.slice(0, 8)}`).join(", ")}`);
  say(`  steps: ${rec.steps.map((s) => `${s.name}:${s.status}`)
    .join(" ")}`);
  say(`  models: draft ${rec.draftModel}, review ${rec.reviewModel}`);
  for (const a of rec.adjustments) say(`  adjustment: ${a.what} -> `
    + `${a.outcome}${a.reason ? ` (${a.reason})` : ""}`);
  say(`  final hash: ${rec.finalHash ?? "none"}`);
  return rec;
}

async function textRun(name, config, expect) {
  const j = textJob(name, config);
  const before = calls.length;
  await j.run();
  const rec = show(`TEXT job ${name}`, j.out);
  say(`  calls made: ${calls.slice(before).map((c) =>
    `${c.step}@${c.model}`).join(" ")}`);
  say(`  out file: ${fs.readFileSync(j.out, "utf8")}`);
  say(`  delivery: ${expect(rec, j)}`);
}

const deliver = (rec, j) => {
  try {
    assertDeliverable({ content: fs.readFileSync(j.out, "utf8"),
      record: rec });
    return "accepted";
  } catch (e) { return `refused: ${e.message.split(": ").pop()}`; }
};

async function pictureRun(name, config) {
  const dir = path.join(tmp, name);
  fs.mkdirSync(dir, { recursive: true });
  renders.length = 0;
  const before = calls.length;
  const r = await makePicture({ prompt: "a calm shop front at dawn",
    job: `INT-${name}`, dir, config, render, premake: unpaused });
  say(`PICTURE job ${name}`);
  say(`  calls made: ${calls.slice(before).map((c) =>
    `${c.step}@${c.model}`).join(" ")}; renders: ${renders.join(", ")}`);
  if (!r.ok) {
    say(`  result: not made, "${r.why}"; status ${r.record?.status}`);
    return;
  }
  say(`  steps: ${r.record.steps.map((s) => `${s.name}:${s.status}`)
    .join(" ")}`);
  say(`  final: ${r.bytes.toString()}`);
  assertDeliverable({ content: r.bytes, record: r.record });
  say("  delivery: accepted (record whole)");
}

say("PART A: the shipped hold (reviewHold.held "
  + `${shipped.reviewHold.held}, 4ts)`);
await textRun("w-loop-text-held", shipped, deliver);
await pictureRun("w-loop-pic-held", shipped);
say();
say("PART B: hold flipped in a test config only (org/gen-loop.json "
  + "unchanged)");
await textRun("w-loop-text-open", flipped, deliver);
await pictureRun("w-loop-pic-open", flipped);
say();
const usage = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach(
  (e) => (e.isDirectory() ? walk(path.join(d, e.name))
    : e.name === "usage.jsonl" ? usage.push(path.join(d, e.name)) : 0));
walk(process.env.MF_JOBS_ROOT);
const lines = usage.flatMap((f) => fs.readFileSync(f, "utf8").split("\n")
  .filter(Boolean).map((l) => JSON.parse(l)));
const ok = lines.filter((l) => l.outcome === "ok");
say(`gateway: ${ok.length} metered calls, models ${[...new Set(ok.map(
  (l) => l.model))].join(", ")}; opus calls ${ok.filter((l) =>
  /opus/.test(l.model)).length}`);
useSpawn(null);
