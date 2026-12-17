// Live run of Goal 2: build the guide of a .ae registrar that has none,
// through the flow, both agents real (web developer drafts from the
// provider's own help pages, quality reviewer checks every step).
// Run: NODE_USE_ENV_PROXY=1 node --import tsx lab/w-adjust-guide/run-guide.mts <provider> <out-dir>
import { mkdirSync, writeFileSync } from "node:fs";
import {
  marketingMemoryStore, marketingOpenJob, type MarketingJobEnv,
} from "../../packages/marketing/src/marketing";
import {
  newStats, runnerGuideChecker, runnerGuideDrafter, sdkSession,
} from "../../packages/runner/src";
import {
  marketingBuildGuide, marketingGuideSentence, marketingKeptGuides,
  marketingNeedGuide, marketingProviderId, marketingSetupGuide,
} from "../../packages/domain-connect/src";
import { readPage } from "../../packages/domain-connect/src/cli-guide";

const [provider = "Dynadot", out = "lab/w-adjust-guide/runs/guide"] =
  process.argv.slice(2);
mkdirSync(out, { recursive: true });
const OP = "operator-own", C = "live-run-client", DOMAIN = "client-site.ae";
const store = marketingMemoryStore();
let t = 0;
const now = () => new Date(Date.now() + t++).toISOString();
const env: MarketingJobEnv = { store, now };
await store.create(OP, "client-number", { client: OP, n: 7, owner: C,
  at: now() });
await store.create(C, "client-file", { client: C, number: "C-0007",
  strict: true, createdAt: now() });
const j = await marketingOpenJob(env, { client: C, kind: "website",
  title: "Guide run", by: { kind: "agent", id: "operations-manager" } });
if (!j.ok) throw new Error(j.message);
const job = j.job.number;
const RECS = [{ type: "A" as const, name: "@", value: "192.0.2.10",
  ttl: 3600 }, { type: "CNAME" as const, name: "www",
  value: "site.host.example", ttl: 3600 }];

const refusal = marketingSetupGuide(provider, DOMAIN, RECS, "en");
console.log("before:", JSON.stringify(refusal));
const need = await marketingNeedGuide(env, OP, C, job, provider, DOMAIN);
console.log("need:", JSON.stringify(need));
const stats = newStats();
const cfg = { root: process.cwd(), session: sdkSession(),
  model: "claude-sonnet-5-5", limits: { maxTurns: 40, maxSeconds: 900,
    maxCostMicros: 8_000_000 } };
const pageOf = async (url: string) => {
  const p = readPage(url);
  return { url, text: p.markdown };
};
const r = await marketingBuildGuide(env, { operator: OP,
  drafter: runnerGuideDrafter(cfg, pageOf, stats),
  checker: runnerGuideChecker(cfg, stats) }, C, job,
marketingProviderId(provider));
const task = await store.get(C, "guide-task",
  `${job}/${marketingProviderId(provider)}`);
writeFileSync(`${out}/task.json`, JSON.stringify(task.ok ? task.record
  : r, null, 1));
const kept = await marketingKeptGuides(env, OP);
const en = marketingSetupGuide(provider, DOMAIN, RECS, "en",
  { extra: kept });
const ar = marketingSetupGuide(provider, DOMAIN, RECS, "ar",
  { extra: kept });
writeFileSync(`${out}/guide-en.html`, en.ok ? en.html : "");
const spend = { calls: stats.calls, costUsd: stats.costMicros / 1e6,
  turns: stats.turns, failed: stats.failed, perCall: stats.perCall };
writeFileSync(`${out}/summary.json`, JSON.stringify({ provider, job,
  result: r.ok ? r.task.state : r.message, rounds: task.ok
    ? task.record.rounds : null, servedEnglish: en.ok,
  servedArabic: ar.ok ? true : ar.refusal, clientSentenceWhileWaiting:
    marketingGuideSentence("preparing", "en"), spend }, null, 1));
console.log(JSON.stringify({ result: r.ok ? r.task.state : r.message,
  servedEnglish: en.ok, servedArabic: ar.ok ? true : ar.refusal, spend }));
