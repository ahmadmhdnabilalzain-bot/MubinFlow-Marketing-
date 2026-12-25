process.env.MF_USAGE_SERVICE ??= 'seo-geo';
// LEDGER 4na, 4nb, 4mn: the gateway refuses every Google text call but
// the ai-visibility measurement, and any Arabic script to Google.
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
const STT = `${G}gemini-transcribe-1:generateContent`;
const PIC = "https://generativelanguage.googleapis.com/v1beta/"
  + "interactions";
const real = globalThis.fetch;
let root, dir, sent;
const body = (t) => JSON.stringify({ contents: [{ parts: [{ text: t }] }] });
const text = (t = "hello") => gatedFetch(TEXT, { method: "POST",
  body: body(t) });
const as = (role, fn, use) => withUsage({ job: "INT-test", step: "s", role,
  use, root }, fn);
const measure = (fn) => as("marketing-analyst", fn, "engine-measure");
const notes = (fn) => as("film-editor", fn, "video-notes");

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

test("the ai-visibility measurement may call a Google text model",
  async () => {
    assert.equal((await measure(text)).status, 200);
    assert.equal(sent, 1);
  });

test("4or: the motion notes role may call a Google text model, "
  + "and no Arabic goes", async () => {
  assert.equal((await notes(text)).status, 200);
  await assert.rejects(notes(() => text("مخبز")),
    /Arabic script/);
});

test("every other role, or none, is refused and nothing is sent",
  async () => {
    for (const role of ["creative-director", "seo-specialist", "copywriter",
      "quality-reviewer", "arabic-editor", "marketing-analyst",
      "film-editor", "unknown", undefined]) {
      await assert.rejects(as(role, text), UsageRefusal);
    }
    assert.equal(sent, 0);
    assert.equal(readUsage(dir).length, 0);
  });

test("no Arabic script goes to Google, even to measure", async () => {
  await assert.rejects(measure(() => text("مخبز")),
    /Arabic script/);
  const pic = () => gatedFetch(PIC, { method: "POST", body: JSON.stringify(
    { model: "gemini-nano-banana-2.1", input: [{ type: "text",
      text: "a sign: مخبز" }] }) });
  await assert.rejects(as("graphic-designer", pic), /Arabic script/);
  assert.equal(sent, 0);
});

test("the rule as a function: generators and speech need no role", () => {
  const g = { provider: "google", model: "gemini-nano-banana-2.1" };
  assert.equal(geminiRefusal({ ...g, role: "graphic-designer" }), null);
  const s = { provider: "google", model: "gemini-transcribe-1" };
  assert.equal(geminiRefusal({ ...s, role: "copywriter" }), null);
  assert.equal(geminiRefusal({ provider: "elevenlabs", model: "x",
    role: "copywriter" }), null);
  for (const role of ["creative-director", "seo-specialist", undefined]) {
    assert.match(geminiRefusal({ provider: "google", model: "gemini-4-neon",
      role }), /ai-visibility measurement only/);
  }
});

test("a speech-to-text call is still under the Arabic rule", async () => {
  const stt = (t) => gatedFetch(STT, { method: "POST", body: body(t) });
  await assert.rejects(as("copywriter", () => stt("مخبز")),
    /Arabic script/);
});
