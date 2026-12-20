// Live run of the concept chat (LEDGER 4rq): the real account-manager
// agent (Sonnet, metered) with a realistic UAE client (a family bakery
// group; no real client names) in three conversations: hesitant, "show
// me more" (after two sets), and a specific change. The client's lines
// are fixed; the agent's are its own. In-memory host: nothing real is
// touched. Run:
//   cd packages/runner && NODE_USE_ENV_PROXY=1 node --import tsx \
//     ../../lab/w-site-mubinflow/concept-chat-run.ts > out.txt
import {
  marketingConceptChat, marketingMemoryStore, marketingOpenJob,
  type MarketingConceptShown,
} from "../../packages/marketing/src/marketing";
import {
  newStats, runnerConceptAgent, sdkSession, type ModelSession,
} from "../../packages/runner/src";
import { gatedCommand, withUsage } from "../../tools/lib/usage.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "..", "..");
const MODEL = "claude-sonnet-5-5";
const OP = "operator-own", C = "bakery-client";
const SET: MarketingConceptShown[] = [
  { id: "c1", headline: "Warm from the oven", set: 1,
    idea: "Photography of hands, flour and steam; the page opens like a "
      + "bakery door at dawn." },
  { id: "c2", headline: "Four generations, one recipe", set: 1,
    idea: "An illustrated family tree whose branches carry each "
      + "loaf's story." },
  { id: "c3", headline: "Order by 6, at your door by 8", set: 1,
    idea: "A type-led, fast ordering page: big numerals, a delivery "
      + "clock, minimal pictures." },
  { id: "c4", headline: "The Ramadan table", set: 2,
    idea: "A 3D laid table you scroll around; each dish opens its "
      + "recipe and its order button." },
  { id: "c5", headline: "Every branch, one smell", set: 2,
    idea: "A motion-led map of the emirates where each branch lights as "
      + "its oven opens." }];
const SCENARIOS: { name: string; setsMade: number; lines: string[] }[] = [
  { name: "1. hesitant", setsMade: 1, lines: [
    "Hmm. I see them but I'm not sure. None of them feels quite right.",
    "They feel a bit cold. Our customers are families, mums and grandmas "
    + "who come on Fridays. It must feel like home.",
    "Yes, please do exactly that." ] },
  { name: "2. show me more (after two sets)", setsMade: 2, lines: [
    "I want to see more options. Can you do a third set of five?",
    "I love the dawn bakery door but the pictures are too polished. "
    + "We are not a hotel.",
    "Yes, go ahead." ] },
  { name: "3. a specific change", setsMade: 1, lines: [
    "I like the family tree one. Can the headline say it is since 1974 "
    + "and can the tree show the Sharjah branch first?",
    "Yes, that is right." ] },
];

const inner: ModelSession = sdkSession();
const session: ModelSession = { run: (r) => {
  let end!: Awaited<ReturnType<ModelSession["run"]>>;
  return withUsage({ job: "INT-lab-4rq", step: "concept-chat",
    role: "account-manager", dir: path.join("/tmp",
      "4rq-usage") }, () => gatedCommand({ provider: "anthropic",
    model: MODEL, estimateUsd: 0.12 }, async () => {
    end = await inner.run(r);
    return { costUsd: end.costMicros / 1e6, units: {
      tokensIn: end.usage.inputTokens + end.usage.cachedTokens,
      tokensOut: end.usage.outputTokens } };
  }).then(() => end));
} };
const stats = newStats();
const agent = runnerConceptAgent({ root: ROOT, session, model: MODEL,
  limits: { maxTurns: 12, maxSeconds: 240, maxCostMicros: 150_000 } },
stats);

const store = marketingMemoryStore();
let t = 0;
const now = () => new Date(Date.UTC(2026, 11, 20, 9, 0, t++)).toISOString();
const clock = { now: async () => ({ ok: true as const, instant: now() }) };
await store.create(OP, "client-number", { client: OP, n: 42, owner: C,
  at: now() });
await store.create(C, "client-file", { client: C, number: "C-0042",
  strict: true, createdAt: now() });

for (const s of SCENARIOS) {
  const j = await marketingOpenJob({ store, now }, { client: C,
    kind: "website", title: s.name, by: { kind: "agent",
      id: "operations-manager" } });
  const job = j.ok ? j.job.number : "";
  const chat = marketingConceptChat({ ports: { store, clock } as never,
    agent });
  console.log(`=== ${s.name} (sets made: ${s.setsMade}) ===\n`);
  for (const line of s.lines) {
    console.log(`CLIENT: ${line}\n`);
    const a = await chat.reply(C, job, line, { kind: "client",
      id: "owner" }, { concepts: SET.filter((c) => c.set <= s.setsMade),
      setsMade: s.setsMade });
    console.log(a.ok ? `AGENT: ${a.say}${a.adjustment
      ? `\n[FILED concept-adjust #${a.adjustment}]` : ""}\n`
      : `[REFUSED ${a.code}: ${a.message}]\n`);
  }
  const f = await store.list(C, "concept-adjustment",
    (r) => r.jobNumber === job);
  console.log(`FILED: ${JSON.stringify(f.ok ? f.records.map((x) => ({
    concept: x.record.concept, change: x.record.change })) : [])}\n`);
}
console.log(`calls ${stats.calls}, cost USD ${(stats.costMicros / 1e6)
  .toFixed(3)}`);
