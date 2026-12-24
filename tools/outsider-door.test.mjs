// The outsider kind of call (practice clients and their judges): the
// gateway records its spend and cache and hands it no knowledge.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import { OUTSIDER } from "./lib/outsider-door.mjs";
import { gatedCommand, withUsage } from "./lib/usage.mjs";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "outsider-"));
const ctx = { root, job: "INT-practice-t", step: "practice",
  role: "practice-outsider", service: "website" };
const spec = (system) => ({ provider: "anthropic",
  model: "claude-opus-5-6", query: "judge this", estimateUsd: 0.1,
  outsider: { system } });
const answer = async () => ({ costUsd: 0.02,
  units: { inputTokens: 5, cacheReadTokens: 7, outputTokens: 3 } });
const lines = () => fs.readFileSync(path.join(root, "internal",
  ctx.job, "usage.jsonl"), "utf8").trim().split("\n").map(JSON.parse);

test("an outsider call is recorded and gets no knowledge", async () => {
  let given;
  await withUsage(ctx, () => gatedCommand(spec(`${OUTSIDER}\nJudge.`),
    async (k) => { given = k; return answer(); }));
  assert.equal(given.prefix, "");
  assert.equal(given.tail, undefined);
  const last = lines().at(-1);
  assert.equal(last.kind, "outsider");
  assert.equal(last.costUsd, 0.02);
  assert.equal(last.units.cacheReadTokens, 7);
  assert.equal(last.packs, undefined);
});

test("refused without the outsider opening", async () => {
  await assert.rejects(withUsage(ctx, () => gatedCommand(
    spec("You write the client's website."), answer)), /outsider/);
});

test("refused outside a practice job, and on an order", async () => {
  for (const other of [{ ...ctx, job: "INT-own-site" },
    { ...ctx, order: "order-one" }]) {
    await assert.rejects(withUsage(other, () => gatedCommand(
      spec(`${OUTSIDER}\nJudge.`), answer)), /outsider/);
  }
});
