// The gateway and spend figures (LEDGER 4ys, am-32): no figure stops a
// call, a spend past one is flagged, and the free `capRefusal` and
// `spendNote` answer what the gateway would.
import './lib/gate-testkit.mjs';
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import {
  capRefusal, gatedFetch, readUsage, withUsage, writeCap,
  readFlags, spendNote,
} from "./lib/usage.mjs";

const FAL = "https://queue.fal.run/google/nano-banana-3/edit";
const real = globalThis.fetch;
const rule = { cap: "none", until: "order-finished", by: "Ahmad",
  said: "No cap until the order is finished.", date: "2026-12-19" };
let root, dir, sent;
// a fal call that is not a render from a prompt (a render names its plan
// call, 4tz): the spend rule is what these tests read
const call = () => gatedFetch(FAL, { method: "POST",
  body: JSON.stringify({ image_url: "https://x.test/a.png" }) });
const as = (spend, fn) => withUsage({ job: "INT-spend", step: "step",
  role: "r", root, spend }, fn);

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "spend-"));
  dir = path.join(root, "internal", "INT-spend");
  fs.mkdirSync(dir, { recursive: true });
  sent = 0;
  globalThis.fetch = async () => {
    sent++;
    return new Response(JSON.stringify({ request_id: "q1" }),
      { status: 200, headers: { "content-type": "application/json" } });
  };
});
afterEach(() => { globalThis.fetch = real; });

test("am-31: a no-cap spend rule lets a fal call through with no "
  + "cap.json and still writes its usage line", async () => {
  await as(rule, call);
  assert.equal(sent, 1);
  const lines = readUsage(dir);
  assert.equal(lines.length, 1);
  assert.equal(lines[0].provider, "fal");
  assert.equal(lines[0].job, "INT-spend");
});

test("4ys: with no rule, or half a rule, and no cap file the call "
  + "goes and is counted", async () => {
  await as(undefined, call);
  for (const bad of [{ ...rule, by: "" }, { ...rule, said: " " },
    { ...rule, by: undefined }, { ...rule, until: "never" }]) {
    await as(bad, call);
  }
  assert.equal(sent, 5);
  assert.equal(readUsage(dir).length, 5);
  assert.equal(readFlags(dir).length, 0);
});

test("am-31: a numeric spend figure is flagged against without a "
  + "cap.json, and a cap.json wins", async () => {
  await as({ ...rule, cap: 0.01 }, call);
  assert.equal(readFlags(dir).length, 1);
  await as({ ...rule, cap: 50 }, call);
  assert.equal(readFlags(dir).length, 1);
  writeCap(dir, 0.01);
  await as({ ...rule, cap: 50 }, call);
  assert.match(readFlags(dir).at(-1).why, /figure is USD 0.01/);
  assert.equal(sent, 3);
});

test("am-32: capRefusal says what the gateway would, sends nothing "
  + "and writes no line", () => {
  const ctx = (spend) => ({ job: "INT-spend", step: "step", root, spend });
  assert.equal(capRefusal(ctx(undefined), "fal"), null);
  assert.equal(capRefusal(ctx(rule), "fal"), null);
  assert.match(capRefusal({ ...ctx(rule), root: undefined, job: "C-0001-J001"
  }, "fal"), /no job folder|folder not found/);
  assert.match(capRefusal({ ...ctx(rule), job: undefined }, "fal"),
    /needs a job number/);
  writeCap(dir, 0.5);
  assert.match(spendNote(ctx(rule), "fal", 1), /figure is USD 0.5000/);
  assert.equal(capRefusal(ctx(rule), "fal", 1), null);
  assert.equal(spendNote(ctx(rule), "fal", 0.1), null);
  assert.equal(sent, 0);
  assert.equal(readUsage(dir).length, 0);
});
