// LEDGER 4mo, 4mn, 4mp: the gateway refuses a Gemini call whose role
// is not the creative director, and any Arabic script to Google.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { geminiRefusal } from "./lib/gemini-role.mjs";
import {
  gatedFetch, readUsage, UsageRefusal, withUsage, writeCap,
} from "./lib/usage.mjs";

const G = "https://mf-gemini-relay.mubinflow.workers.dev/"
  + "generativelanguage.googleapis.com/v1beta/models/";
const TEXT = `${G}gemini-4-neon:generateContent`;
const PIC = "https://generativelanguage.googleapis.com/v1beta/"
  + "interactions";
const real = globalThis.fetch;
let root, dir, sent;
const body = (t) => JSON.stringify({ contents: [{ parts: [{ text: t }] }] });
const text = (t = "hello") => gatedFetch(TEXT, { method: "POST",
  body: body(t) });
const as = (role, fn) => withUsage({ job: "INT-test", step: "s", role,
  root }, fn);

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "gr-"));
  dir = path.join(root, "internal", "INT-test");
  fs.mkdirSync(dir, { recursive: true });
  writeCap(dir, 1);
  sent = 0;
  globalThis.fetch = async () => {
    sent++;
    return new Response(JSON.stringify({ usageMetadata: {
      promptTokenCount: 10, candidatesTokenCount: 1 } }), { status: 200,
    headers: { "content-type": "application/json" } });
  };
});
afterEach(() => { globalThis.fetch = real; });

test("the creative director may call Gemini", async () => {
  assert.equal((await as("creative-director", text)).status, 200);
  assert.equal(sent, 1);
});

test("any other role, or none, is refused and nothing is sent",
  async () => {
    for (const role of ["copywriter", "quality-reviewer", "arabic-editor",
      "seo-specialist", "unknown", undefined]) {
      await assert.rejects(as(role, text), UsageRefusal);
    }
    assert.equal(sent, 0);
    assert.equal(readUsage(dir).length, 0);
  });

test("no Arabic script goes to Google, even for the director",
  async () => {
    await assert.rejects(as("creative-director", () => text("مخبز")),
      /Arabic script/);
    const pic = () => gatedFetch(PIC, { method: "POST", body: JSON.stringify(
      { model: "gemini-nano-banana-2.1", input: [{ type: "text",
        text: "a sign: مخبز" }] }) });
    await assert.rejects(as("graphic-designer", pic), /Arabic script/);
    assert.equal(sent, 0);
  });

test("the rule as a function: generators need no role", () => {
  const g = { provider: "google", model: "gemini-nano-banana-2.1" };
  assert.equal(geminiRefusal({ ...g, role: "graphic-designer" }), null);
  assert.equal(geminiRefusal({ provider: "elevenlabs", model: "x",
    role: "copywriter" }), null);
  assert.match(geminiRefusal({ provider: "google", model: "gemini-4-neon",
    role: "copywriter" }), /creative-director only/);
});

test("seo-specialist only with a filed Neon verdict (4mp)", () => {
  const m = { provider: "google", model: "gemini-4-neon",
    role: "seo-specialist" };
  const v = path.join(root, "lab/seo-bakeoff");
  assert.match(geminiRefusal(m, root), /creative-director only/);
  fs.mkdirSync(v, { recursive: true });
  fs.writeFileSync(path.join(v, "verdict.json"),
    JSON.stringify({ winner: "claude-sonnet-5-5" }));
  assert.match(geminiRefusal(m, root), /creative-director only/);
  fs.writeFileSync(path.join(v, "verdict.json"),
    JSON.stringify({ winner: "gemini-4-neon" }));
  assert.equal(geminiRefusal(m, root), null);
  assert.match(geminiRefusal({ ...m, body: body("مخبز") }, root),
    /Arabic script/);
});
