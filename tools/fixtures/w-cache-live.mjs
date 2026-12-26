#!/usr/bin/env node
// The live proof of the prompt cache (W-CACHE, LEDGER 4tz, 4ut): real
// calls on both Claude call paths, one service each, with the cache
// read and write of every call, the hit rate and the cost from the
// meter's own price rows.
//   MF_JOBS_ROOT=<scratch> node --import tsx tools/fixtures/w-cache-live.mjs
//     <ask|sdk> <service> <calls> [order]
import { jobHome } from "../lib/job-home.mjs";
import fs from "node:fs";
import path from "node:path";
import { claudeAsk } from "../lib/claude-ask.mjs";
import { assemble } from "../lib/model-door.mjs";
import { anthropicActual } from "../lib/usage-anthropic.mjs";
import { priceRow } from "../lib/usage-meter.mjs";
import { readUsageRaw, withUsage, writeCap } from "../lib/usage.mjs";

const [via, service, n, order] = process.argv.slice(2);
const ROLES = ["account-manager", "copywriter", "account-manager",
  "web-developer", "creative-director", "copywriter", "web-developer",
  "account-manager"];
const MODEL = "claude-sonnet-5-6";
const JOB = `INT-w-cache-${via}-${service}`;
const dir = jobHome(process.env.MF_JOBS_ROOT, JOB);
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 30);
const k0 = assemble("account-manager", undefined, { service });
console.log(`${via} path, service ${service}: door prefix `
  + `${k0.prefix.length} chars, packs tail ${k0.tail.length} chars`);
const say = (i, role) => `Step ${i + 1} (${role}): in one sentence, `
  + "what is your first move on this order?";
let session = null;
if (via === "sdk") {
  const src = "../../packages/runner/src";
  const { sdkSession } = await import(`${src}/sdk-session.ts`);
  const { doorSession } = await import(`${src}/door-session.ts`);
  session = doorSession(sdkSession(), { model: MODEL, estimateUsd: 1 });
}
for (let i = 0; i < Number(n); i += 1) {
  const role = ROLES[i % ROLES.length];
  const ctx = { job: JOB, step: `s${i + 1}`, role, service,
    ...(order ? { order } : {}) };
  const system = `You are the ${role}. Answer in one sentence.`;
  await withUsage(ctx, () => via === "ask"
    ? claudeAsk({ work: 'live-proof',
      model: MODEL, system, task: say(i, role) })
    : session.run({ system, first: say(i, role), model: MODEL, tools: [],
      native: [], limits: { maxTurns: 3 }, signal: new
      AbortController().signal, dispatch: async () => ({ text: "",
        images: [] }), emit: () => {} }));
}
let tin = 0; let tread = 0;
for (const l of readUsageRaw(dir).filter((x) => x.outcome === "ok")) {
  const u = l.units;
  const meter = anthropicActual({ model: MODEL }, { model: MODEL, usage: {
    input_tokens: u.tokensIn - u.cacheRead - u.cacheWrite,
    output_tokens: u.tokensOut, cache_read_input_tokens: u.cacheRead,
    cache_creation: { ephemeral_1h_input_tokens: u.cacheWrite } } },
  priceRow);
  tin += u.tokensIn; tread += u.cacheRead;
  console.log(`${l.step} ${l.role.padEnd(17)} in ${String(u.tokensIn)
    .padStart(7)} read ${String(u.cacheRead).padStart(7)} write ${String(
    u.cacheWrite).padStart(7)} hit ${(100 * u.cacheRead / u.tokensIn)
    .toFixed(1).padStart(5)}% reported USD ${l.costUsd.toFixed(4)} `
    + `meter USD ${(meter.micros / 1e6).toFixed(4)}`);
}
console.log(`total: ${tread} of ${tin} input tokens read from the cache`);
