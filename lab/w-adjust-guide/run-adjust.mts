// Live run of Goal 1: the real account-manager agent holds the
// adjustment chat on a built site; the code records a request only
// when the client confirms. Two cases: one confirmed (chat -> request
// -> round -> make step), one dropped (nothing recorded).
// Run: NODE_USE_ENV_PROXY=1 node --import tsx lab/w-adjust-guide/run-adjust.mts <out-dir>
import { mkdirSync, writeFileSync } from "node:fs";
import {
  marketingAdjustChat, marketingAdjustmentMade, marketingAdjustmentReviewed,
  marketingMemoryStore, marketingOpenJob,
  type MarketingJobEnv,
} from "../../packages/marketing/src/marketing";
import {
  newStats, runnerAdjustAgent, sdkSession,
} from "../../packages/runner/src";
import { loadFixture } from "../../packages/contract/tests/marketing-fixture";

const out = process.argv[2] ?? "lab/w-adjust-guide/runs/adjust";
mkdirSync(out, { recursive: true });
const OP = "operator-own", C = "live-run-client";
const stats = newStats();
const cfg = { root: process.cwd(), session: sdkSession(),
  model: "claude-sonnet-5-5", limits: { maxTurns: 12, maxSeconds: 240,
    maxCostMicros: 2_000_000 } };
const me = { kind: "client", id: "owner" } as const;

async function world() {
  const store = marketingMemoryStore();
  let t = 0;
  const now = () => new Date(Date.now() + t++).toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(OP, "client-number", { client: OP, n: 8, owner: C,
    at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0008",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Adjust run", by: { kind: "agent", id: "operations-manager" } });
  if (!j.ok) throw new Error(j.message);
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  const put = await store.create(C, "document", { client: C,
    jobNumber: j.job.number, envelope: { ...base, client: C, version: 40,
      status: "signed-off", signOff: { by: "operations-manager",
        date: "2027-07-01" } }, body: f["body"] } as never);
  if (!put.ok) throw new Error(put.message);
  const clock = { now: async () => ({ ok: true as const,
    instant: now() }) } as never;
  const chat = marketingAdjustChat({ ports: { store, clock },
    agent: runnerAdjustAgent(cfg, stats) });
  return { store, env, job: j.job.number, chat };
}

async function say(w: Awaited<ReturnType<typeof world>>, text: string,
  log: string[]) {
  log.push(`CLIENT: ${text}`);
  const r = await w.chat.reply(C, w.job, text, me);
  log.push(r.ok ? `AGENT: ${r.say}${r.round ? `  [recorded round ${
    r.round}]` : ""}` : `REFUSED (${r.code}): ${r.message}`);
  const rounds = await w.store.list(C, "job-adjustment");
  log.push(`  rounds recorded: ${rounds.ok ? rounds.records.length : "?"}`);
}

const log: string[] = ["# Case 1: the client asks, then confirms", ""];
const a = await world();
await say(a, "Hello, the phone number in the header is a bit small on "
  + "my phone. Can you make it bigger?", log);
await say(a, "Yes, please go ahead.", log);
const steps = await a.store.list(C, "step-record");
log.push("", `step records: ${JSON.stringify(steps.ok ? steps.records.map(
  (x) => [x.record.kind, x.record.role, x.record.round, x.record.done])
  : [])}`);
log.push("", "# Case 1b: the free revision is used; the same chat takes a "
  + "second request. The round is done first (make and review by the "
  + "code's chain), then the client asks again.", "");
{
  const k = { client: C, job: a.job, round: 1 };
  const me2 = { kind: "agent", id: "web-developer" } as const;
  const rv = { kind: "agent", id: "quality-reviewer" } as const;
  await marketingAdjustmentMade(a.env, k, me2, "Phone number set larger");
  await marketingAdjustmentReviewed(a.env, k, rv, "approved",
    "Phone number set larger");
}
await say(a, "Thanks, that looks good. Could you also make the "
  + "logo bigger in the header?", log);
await say(a, "Yes please.", log);
const cos = await a.store.list(C, "job-change-order");
log.push("", `change orders: ${JSON.stringify(cos.ok ? cos.records.map(
  (x) => [x.record.n, x.record.state, x.record.reason]) : [])}`);
const rds = await a.store.list(C, "job-adjustment");
log.push(`rounds: ${rds.ok ? rds.records.length : "?"} (the second `
  + "request opened none)");
log.push("", "# Case 1c: a vague request, then a full rework", "");
const v = await world();
await say(v, "I don't like it, make it better.", log);
await say(v, "Ok: the page names should be in bigger text on the menu.",
  log);
log.push("", "# Case 2: the client asks, then drops it", "");
const b = await world();
await say(b, "Could you move the opening hours to the top of the page?",
  log);
await say(b, "Actually no, leave it as it is.", log);
await say(b, "ok thanks", log);
log.push("", `spend: ${JSON.stringify({ calls: stats.calls,
  costUsd: stats.costMicros / 1e6, turns: stats.turns,
  failed: stats.failed })}`);
writeFileSync(`${out}/chat-log.txt`, `${log.join("\n")}\n`);
console.log(log.join("\n"));
