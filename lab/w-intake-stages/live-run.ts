// The live run of the staged intake chat (LEDGER 4pj, 4kg): the real
// chat loop, the client-onboarding agent and the account-manager
// reviewer (Sonnet) through the runner, and a simulated client (also
// Sonnet) playing an invented UAE business. Every model call goes
// through the usage gateway (tools/lib/usage.mjs, `gatedCommand`), so
// each call is one line of usage.jsonl in this folder. No judge call,
// no picture. Run from packages/runner:
//   NODE_USE_ENV_PROXY=1 node --import tsx \
//     ../../lab/w-intake-stages/live-run.ts <profile-id> [max-usd]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import {
  marketingChatTurnShape, marketingIntakeChat, marketingMemoryHost,
} from "../../packages/marketing/src/marketing";
import {
  newStats, runnerIntakeAgent, runnerIntakeReviewer, sdkSession,
  type ModelSession,
} from "../../packages/runner/src";
import { gatedCommand, withUsage } from "../../tools/lib/usage.mjs";
import { signedIntakeProblems } from "../../tools/lib/intake-gate.mjs";
import { benchmarkRecords } from "../../tools/lib/client-benchmarks.mjs";
import { assetPlan } from "../../tools/lib/assets-plan.mjs";
import { liveSite } from "../w-intake-chat/live-site.mjs";
import { PROFILES } from "./profiles";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const MODEL = "claude-sonnet-5-5";
const MAX_TURNS = 18;
const id = process.argv[2] ?? "";
const cap = Number(process.argv[3] ?? "1.0");
/** A chat-state.json of an earlier pass of this chat to carry on from,
 * so the turns already paid for are not asked again. */
const resumeFrom = process.argv[4];
const profile = PROFILES.find((p) => p.id === id);
if (!profile) throw new Error(`profile: ${PROFILES.map((p) => p.id)}`);
const OUT = path.join(HERE, "live", profile.id);
mkdirSync(OUT, { recursive: true });

const inner: ModelSession = sdkSession();
let step = "start";
const meter = { micros: 0, calls: 0 };
/** One model session whose every run is a metered paid call. */
const session: ModelSession = { run: (r) => {
  let end!: Awaited<ReturnType<ModelSession["run"]>>;
  return withUsage({ job: "INT-w-intake-stages", step, role: "client-onboarding",
    dir: path.join(HERE, "jobs") }, () => gatedCommand({
    provider: "anthropic", model: MODEL, estimateUsd: 0.12 }, async () => {
    end = await inner.run(r);
    meter.micros += end.costMicros; meter.calls += 1;
    return { costUsd: end.costMicros / 1e6, units: {
      tokensIn: end.usage.inputTokens + end.usage.cachedTokens,
      tokensOut: end.usage.outputTokens } };
  }).then(() => end));
} };
const limits = { maxTurns: 12, maxSeconds: 240, maxCostMicros: 150_000 };
const stats = newStats();

async function askClient<T>(system: string, first: string, name: string,
  shape: z.ZodType<T>, again = 2): Promise<T> {
  let got: unknown;
  const end = await session.run({ system, first, model: MODEL, tools: [{
    name, description: "Your answer, once.",
    inputSchema: z.toJSONSchema(shape) as Record<string, unknown> }],
  native: [], limits, signal: new AbortController().signal,
  emit: () => {}, dispatch: async (n, i) => {
    if (n === name && got === undefined) got = i;
    return { text: "Received.", images: [] };
  } });
  const p = shape.safeParse(got);
  if (p.success) return p.data;
  if (again > 0) return askClient(system, first, name, shape, again - 1);
  throw new Error(`client model: ${end.reason} ${end.error ?? ""}`);
}

const Say = z.object({ say: z.string().min(1),
  upload: z.array(z.string()).optional() });
const clientRules = [`You play a client in a chat with a marketing `
  + `agency's onboarding agent. ${profile.persona}`, "",
"Facts you hold (never list them; give one only when the agent's "
+ "question touches it, in your own words, briefly):",
...profile.facts.map((f) => `- ${f}`), "",
"Write like a busy owner: one to four short sentences, English. If "
+ "asked something your facts do not cover, improvise plausibly or say "
+ "you will check. When the agent has read back the list of what will "
+ "be delivered and the instruction says so, answer exactly as told. "
+ "A file you hold is sent by naming it in `upload` (with a few words "
+ "in `say`)."]
  .join("\n");

const host = marketingMemoryHost({ start: new Date().toISOString() });
const ports = { ...host.ports, site: liveSite() };
const cfg = { root: ROOT, session, model: MODEL, limits };
const reviewer = runnerIntakeReviewer(cfg, stats);
const verdicts: { enough: boolean; gaps: string[] }[] = [];
const chat = marketingIntakeChat({ ports,
  agent: runnerIntakeAgent(cfg, stats),
  reviewer: async (i) => { step = "review"; const v = await reviewer(i);
    verdicts.push(v); return v; } });

const spent = () => meter.micros / 1e6;
const total = () => spent() + prior;
const lines = [`# Live run: ${profile.id} (${profile.service})`, "",
  `Agent, reviewer and simulated client: ${MODEL}; every call metered `
  + "through tools/lib/usage.mjs (jobs/INT-w-intake-stages).", ""];
const say = (w: string, t: string) => lines.push(`**${w}:** ${t}`, "");
const CLIENT = "live-client";
step = "agent";
let prior = 0;
if (resumeFrom) {
  const held = JSON.parse(readFileSync(resumeFrom, "utf8"));
  const was = path.join(path.dirname(resumeFrom), "score.json");
  prior = JSON.parse(readFileSync(was, "utf8")).cost.totalUsd;
  const seed = await ports.store.create(CLIENT, "intake-chat", held);
  if (!seed.ok) throw new Error(`resume: ${seed.message}`);
  lines.push(`*Carried on from ${path.relative(HERE, resumeFrom)}: the `
    + `turns below, already paid for (USD ${prior.toFixed(3)}), come first.*`,
  "");
  for (const t of held.turns) say(t.from === "agent" ? "Agent" : "Client",
    t.text);
}
const start = resumeFrom ? await chat.resume(CLIENT)
  : await chat.start({ client: CLIENT, order: "o-live-1",
    service: profile.service });
if (!start.ok) throw new Error(`start: ${start.message}`);
if (!resumeFrom || start.say) say("Agent", start.say);
let state = start.state;
let stopped = "";
let confirmed = false;
for (let n = 0; n < MAX_TURNS && !confirmed; n++) {
  if (total() > cap) { stopped = `stopped: cost ${total()} over ${cap}`;
    break; }
  const talk = state.turns.map((t) => `${t.from === "agent" ? "Agent"
    : "You"}: ${t.text}`).join("\n");
  const readback = state.ready ? "\n\n(The agent has read back the "
    + "deliverable list. If it is right, your whole reply is exactly the "
    + "word: Confirmed. If not, say what to change.)" : "";
  step = "client";
  const c = await askClient(clientRules, `${talk}${readback}\n\nYour `
    + "reply:", "say", Say);
  const files = (c.upload ?? []).filter((f) => f === "pearl-logo.svg");
  say("Client", `${c.say}${files.length ? ` [uploads: ${files}]` : ""}`);
  step = "agent";
  const r = state.ready && /^confirmed\.?$/i.test(c.say.trim())
    ? await chat.confirm(CLIENT, c.say.trim())
    : files.length ? await chat.upload(CLIENT, files.map((name) => ({
      name, bytes: readFileSync(path.join(HERE, "assets", name)) })), c.say)
      : await chat.reply(CLIENT, c.say);
  if (!r.ok) { say("(refused)", `${r.code}: ${r.message}`); stopped = r.code;
    break; }
  state = r.state; confirmed = state.status === "confirmed";
  if (!confirmed) say("Agent", r.say);
}
const out: string[] = [];
let signed: any = null;
if (confirmed) {
  const h = await chat.handOver(CLIENT);
  out.push(`hand-over: ${h.ok ? "ok" : h.message}`);
  if (h.ok) {
    signed = h.signed;
    writeFileSync(path.join(OUT, "signed-intake.json"),
      JSON.stringify(h.signed, null, 2) + "\n");
    out.push(`gate problems (tools/lib/intake-gate.mjs): ${JSON.stringify(
      signedIntakeProblems(h.signed))}`);
  }
} else out.push(`not confirmed: ${stopped || "turn limit"}`);
if (signed) {
  const want = profile.expect;
  out.push(`sector: ${signed.sector} (${signed.sectorWords})`,
    `reference sites kept: ${signed.benchmarks.length} `
    + `(${signed.benchmarks.map((b: any) => b.url ?? `${b.handle} on ${
      b.platform}`).join(", ")})`,
    `style direction picked: ${signed.directionPicked ?? "none"}`,
    `assetsMissing: ${JSON.stringify(signed.assetsMissing)}`,
    `deliverables confirmed: ${JSON.stringify(signed.deliverables.list)}`,
    `guardrails as expected: sites ${(signed.benchmarks.length > 0)
      === want.benchmarks}, direction ${(signed.directionPicked !== undefined)
      === want.direction}, assets ${JSON.stringify(signed.assetsMissing)
      === JSON.stringify(want.assetsMissing)}`,
    `benchmark records: ${JSON.stringify(benchmarkRecords(signed))}`,
    `asset plan: ${JSON.stringify(assetPlan(signed.assetsMissing))}`);
}
const cost = { totalUsd: total(), thisPassUsd: spent(),
  earlierPassUsd: prior, modelCalls: meter.calls,
  agentCalls: stats.calls, failedCalls: stats.failed,
  maxCallUsd: stats.maxCallMicros / 1e6, verdicts,
  packFilesRead: [...stats.packFilesRead].sort(),
  turnShapes: state.turns.filter((t) => t.from === "agent").map((t) =>
    marketingChatTurnShape(t.text)) };
out.push(`cost: ${JSON.stringify(cost)}`);
lines.push("## Outcome", "", ...out.map((o) => `- ${o}`), "");
writeFileSync(path.join(OUT, "transcript.md"), lines.join("\n"));
writeFileSync(path.join(OUT, "score.json"), JSON.stringify({ profile:
  profile.id, service: profile.service, confirmed, stopped, cost }, null, 2)
  + "\n");
const st = await chat.state(CLIENT);
writeFileSync(path.join(OUT, "chat-state.json"), JSON.stringify(
  st.ok ? st.record : null, null, 2) + "\n");
console.log(out.join("\n"));
