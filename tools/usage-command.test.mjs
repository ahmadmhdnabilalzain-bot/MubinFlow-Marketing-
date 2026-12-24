process.env.MF_USAGE_SERVICE ??= 'seo-geo';
// A paid call made by the Claude command line goes through the gateway
// too (LEDGER 4mn): cap checked first, a line in usage.jsonl either way.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeEach, test } from "node:test";
import {
  gatedCommand, readFlags, readUsage, readUsageRaw, UsageRefusal,
  withUsage, writeCap,
} from "./lib/usage.mjs";
import { ANSWERS } from "./lib/answer-keep.mjs";
import { aliasOf, parse } from "./claude-seat.mjs";

let root, dir;
const as = (fn) => withUsage({ job: "INT-test", step: "gate-1",
  role: "arabic-seat", root }, fn);
const spec = { provider: "anthropic", model: "claude-opus-5-6",
  estimateUsd: 0.4 };

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "usage-cmd-"));
  dir = path.join(root, "internal", "INT-test");
  fs.mkdirSync(dir, { recursive: true });
  writeCap(dir, 1);
});

test("a call is recorded with its model and the cost reported", async () => {
  await as(() => gatedCommand(spec, async () => ({ costUsd: 0.1234,
    units: { tokensIn: 10, tokensOut: 5 }, requestId: "s1" })));
  const [l] = readUsage(dir);
  assert.equal(l.provider, "anthropic");
  assert.equal(l.model, "claude-opus-5-6");
  assert.equal(l.costUsd, 0.1234);
  assert.equal(l.kind, "models");
  assert.equal(l.outcome, "ok");
});

test("4ys: a call past the figure runs and is flagged", async () => {
  let ran = false;
  // Google keeps its cap; Claude has none while the build runs (4nd)
  const two = () => gatedCommand({ ...spec, provider: "google",
    model: "gemini-4-neon" }, async () => {
    ran = true;
    return { costUsd: 0.7 };
  });
  await as(two);
  ran = false;
  assert.equal(readFlags(dir).length, 0);
  await as(two);
  assert.equal(ran, true);
  assert.match(readFlags(dir)[0].why, /figure is USD 1/);
});

test("a failed call is held at its full likely cost; the error stays",
  async () => {
    await assert.rejects(as(() => gatedCommand(spec, async () => {
      throw new Error("claude exited 1");
    })), /claude exited 1/);
    const [l] = readUsage(dir);
    assert.equal(l.basis, "likely-full");
    assert.equal(l.costUsd, l.estimateUsd);
  });

test("a call with no job is refused", async () => {
  await assert.rejects(withUsage({ root }, () => gatedCommand(spec,
    async () => ({ costUsd: 0 }))), UsageRefusal);
});

test("the seat tool reads its arguments and maps a model to an alias", () => {
  assert.equal(aliasOf("claude-opus-5-6"), "opus");
  assert.equal(aliasOf("claude-sonnet-5-6"), "sonnet");
  assert.throws(() => parse(["--model", "m"]), /bad argument|required/);
  assert.equal(parse(["--model", "m", "--task", "t", "--out", "o", "--job",
    "INT-x", "--step", "s"]).job, "INT-x");
});

test("the pending line is on disk before the command runs (4mm)",
  async () => {
    let seen;
    await as(() => gatedCommand(spec, async () => {
      seen = readUsageRaw(dir);
      return { costUsd: 0.1 };
    }));
    assert.equal(seen.length, 1);
    assert.equal(seen[0].outcome, "pending");
    const raw = readUsageRaw(dir);
    assert.equal(raw.length, 2);
    assert.equal(raw[1].callId, seen[0].callId);
    assert.equal(readUsage(dir).length, 1);
  });

test("a stopped run leaves its pending line behind (4mm)", async () => {
  // run() never answers: the process is killed mid-call
  // the run says it was reached: no clock is waited on
  await new Promise((reached) => { void as(() => gatedCommand(spec, () => {
    reached(); return new Promise(() => {}); })); });
  const left = readUsage(dir);
  assert.equal(left.length, 1);
  assert.equal(left[0].outcome, "pending");
});

test("the answer and the files carried are kept with the call", async () => {
  await as(() => gatedCommand(spec, async () => ({ costUsd: 0.01,
    text: "a written answer" })));
  const l = readUsage(dir).at(-1);
  assert.equal(fs.readFileSync(path.join(dir, ANSWERS,
    `${l.callId}.txt`), "utf8"), "a written answer");
  assert.ok(l.pool.carried.whole.length > 0);
});
