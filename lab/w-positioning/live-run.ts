// The live run of the positioning questions and research (LEDGER 4zd,
// 4kg): the real chat loop, the client-onboarding agent, the research
// seat with real web search and the account-manager reviewer, over the
// session's own model door. The client is a model playing a profile.
// Every model call goes through the usage gateway. Nothing is published
// and no message reaches a person. Run from packages/runner:
//   NODE_USE_ENV_PROXY=1 node --import tsx \
//     ../../lab/w-positioning/live-run.ts <profile-id>
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import {
  marketingIntakeChat, marketingMemoryHost, marketingPositioningProblems,
} from "../../packages/marketing/src/marketing";
import {
  newStats, runnerIntakeAgent, runnerIntakeReviewer,
  runnerPositioningResearch, sdkSession, type ModelSession,
} from "../../packages/runner/src";
import { gatedCommand, withUsage } from "../../tools/lib/usage.mjs";
import { PROFILES, type Profile } from "./profiles";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const MODEL = "claude-sonnet-5-6";
const MAX_TURNS = 14;
const CLIENT = "live-client";
// what one run may take; the cost is only what a run is expected to have
const CHAT_TURNS = 12;
const CHAT_SECONDS = 240;
const CHAT_MICROS = 150_000;
const RESEARCH_TURNS = 30;
const RESEARCH_SECONDS = 480;
const RESEARCH_MICROS = 1_000_000;
const ESTIMATE_USD = 0.2;
const PER_USD = 1_000_000;
const CENTS = 2;
const CHAT_LIMITS = { maxTurns: CHAT_TURNS, maxSeconds: CHAT_SECONDS,
  maxCostMicros: CHAT_MICROS };
const RESEARCH_LIMITS = { maxTurns: RESEARCH_TURNS,
  maxSeconds: RESEARCH_SECONDS, maxCostMicros: RESEARCH_MICROS };

// the roster agent each step is (the model door takes no other role); the
// played client is metered under the agent that holds the chat
const ROLES: Record<string, string> = { start: "client-onboarding",
  client: "client-onboarding", agent: "client-onboarding",
  research: "marketing-strategist", review: "account-manager" };
const meter = { micros: 0, calls: 0, searches: 0 };
let step = "start";
const inner = sdkSession();
/** One model session whose every run is a metered paid call. */
const session: ModelSession = { run: async (r) => {
  let end!: Awaited<ReturnType<ModelSession["run"]>>;
  const emit: typeof r.emit = (e) => {
    if (e.kind === "native") meter.searches += 1;
    r.emit(e);
  };
  await withUsage({ job: "INT-w-positioning", step, service: "social-content",
    role: ROLES[step] ?? "client-onboarding",
    dir: path.join(HERE, "jobs") }, () => gatedCommand({
    provider: "anthropic", model: MODEL, estimateUsd: ESTIMATE_USD }, async () => {
    end = await inner.run({ ...r, emit });
    meter.micros += end.costMicros; meter.calls += 1;
    return { costUsd: end.costMicros / PER_USD, units: {
      tokensIn: end.usage.inputTokens + end.usage.cachedTokens,
      tokensOut: end.usage.outputTokens } };
  }));
  return end;
} };

const Say = z.object({ say: z.string().min(1) });

const clientRules = (p: Profile) => [`You play a client in a chat with a `
  + `marketing agency's onboarding agent. ${p.persona}`, "",
"Facts you hold (give one only when a question touches it):",
...p.facts.map((f) => `- ${f}`), "",
"Answer like a busy owner: one to three short sentences. Answer what is "
+ "asked, a few words being enough. Submit your reply with `say` once."]
  .join("\n");

async function clientSays(p: Profile, talk: string): Promise<string> {
  let got: unknown;
  const end = await session.run({ system: clientRules(p),
    first: `${talk}\n\nYour reply:`, model: MODEL, tools: [{ name: "say",
      description: "Your reply, once.",
      inputSchema: z.toJSONSchema(Say) as Record<string, unknown> }],
    native: [], limits: CHAT_LIMITS, signal: new AbortController().signal,
    emit: () => {}, dispatch: async (n, i) => {
      if (n === "say" && got === undefined) got = i;
      return { text: "Received.", images: [] };
    } });
  const s = Say.safeParse(got);
  if (!s.success) throw new Error(`client model: ${end.reason} ${
    end.error ?? ""}`);
  return s.data.say;
}

async function run(p: Profile) {
  const out = path.join(HERE, "live", p.id);
  mkdirSync(out, { recursive: true });
  const host = marketingMemoryHost({ start: new Date().toISOString() });
  const stats = newStats();
  const cfg = { root: ROOT, session, model: MODEL, limits: CHAT_LIMITS };
  const agent = runnerIntakeAgent(cfg, stats);
  const research = runnerPositioningResearch(
    { ...cfg, limits: RESEARCH_LIMITS }, stats);
  const reviewer = runnerIntakeReviewer(cfg, stats);
  const notices: string[] = [];
  const chat = marketingIntakeChat({ ports: host.ports,
    agent: async (i) => { step = "agent";
      if (i.notice) notices.push(i.notice);
      return agent(i); },
    reviewer: async (i) => { step = "review"; return reviewer(i); },
    research: async (i) => { step = "research"; return research(i); } });
  const lines = [`# Live run: ${p.title}`, "", p.note, ""];
  const say = (w: string, t: string) => lines.push(`**${w}:** ${t}`, "");
  const start = await chat.start({ client: CLIENT, order: "o-live-1",
    service: "organic-social" });
  if (!start.ok) throw new Error(`start: ${start.message}`);
  say("Agent", start.say);
  type Talk = { state: typeof start.state; stopped: string };
  const turn = async (state: Talk["state"], n: number): Promise<Talk> => {
    if (state.ready && marketingPositioningProblems(state).length === 0) {
      return { state, stopped: "positioning stands and is read back" };
    }
    if (n >= MAX_TURNS) return { state, stopped: "turn limit" };
    step = "client";
    const talk = state.turns.map((t) => `${t.from === "agent" ? "Agent"
      : "You"}: ${t.text}`).join("\n");
    const said = await clientSays(p, talk);
    say("Client", said);
    const r = await chat.reply(`${CLIENT}/organic-social`, said);
    if (!r.ok) {
      say("(refused)", `${r.code}: ${r.message}`);
      return { state, stopped: `${r.code}: ${r.message}` };
    }
    say("Agent", r.say);
    console.log(p.id, "turn", n, "usd",
      (meter.micros / PER_USD).toFixed(CENTS));
    return turn(r.state, n + 1);
  };
  const { state, stopped } = await turn(start.state, 0);
  const result = { stopped, ready: state.ready === true,
    problems: marketingPositioningProblems(state),
    followedUp: state.followedUp ?? [], notices,
    answers: Object.fromEntries(Object.entries(state.floor)
      .map(([k, v]) => [k, v.value])),
    positioning: state.positioning ?? null };
  writeFileSync(path.join(out, "transcript.md"), lines.join("\n"));
  writeFileSync(path.join(out, "research.json"),
    `${JSON.stringify(state.research ?? null, null, 1)}\n`);
  writeFileSync(path.join(out, "result.json"),
    `${JSON.stringify(result, null, 1)}\n`);
  writeFileSync(path.join(out, "cost.json"), `${JSON.stringify({
    usd: meter.micros / PER_USD, modelCalls: meter.calls,
    webCalls: meter.searches, failedCalls: stats.failed }, null, 1)}\n`);
  console.log(JSON.stringify(result, null, 1));
}

const profile = PROFILES.find((p) => p.id === process.argv[2]);
if (!profile) throw new Error(`profile: ${PROFILES.map((p) => p.id)}`);
await run(profile);
