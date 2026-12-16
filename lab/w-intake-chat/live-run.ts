// The live run of the intake chat (LEDGER 4kg, 4lq, 4ls): the real
// chat loop, the client-onboarding agent and the account-manager
// reviewer through the runner on the signed-in model client, the real
// survey of a real public site for an upgrade, the intake reader for
// uploads, and a separate model playing a client with a hidden
// profile. Run from packages/runner:
//   NODE_USE_ENV_PROXY=1 node --import tsx \
//     ../../lab/w-intake-chat/live-run.ts <profile-id> [max-usd]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import {
  marketingIntakeChat, marketingMemoryHost,
} from "../../packages/marketing/src/marketing";
import {
  newStats, runnerIntakeAgent, runnerIntakeReviewer, sdkSession,
  type ModelSession,
} from "../../packages/runner/src";
import {
  createIntakeReader, sdkSee,
} from "../../packages/intake-reader/src";
import { marketingChatTurnShape } from
  "../../packages/marketing/src/marketing";
import { signedIntakeProblems } from "../../tools/lib/intake-gate.mjs";
import { liveSite } from "./live-site.mjs";
import { PROFILES, type Profile } from "./profiles";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const MODEL = process.env["CHAT_MODEL"] ?? "claude-sonnet-5-5";
const SIDE = process.env["SIDE_MODEL"] ?? "claude-haiku-5-5";
const MAX_TURNS = 16;
const id = process.argv[2] ?? "";
const cap = Number(process.argv[3] ?? "0.40");
const profile = PROFILES.find((p) => p.id === id);
if (!profile) throw new Error(`profile: ${PROFILES.map((p) => p.id)}`);
const OUT = path.join(HERE, "live", profile.id);
mkdirSync(OUT, { recursive: true });

const session: ModelSession = sdkSession();
const limits = { maxTurns: 12, maxSeconds: 240, maxCostMicros: 150_000 };
const stats = newStats();
const side = { costMicros: 0, calls: 0 };

/** One answer of a small model through one tool. */
async function askSide<T>(system: string, first: string, name: string,
  shape: z.ZodType<T>, again = 3): Promise<T> {
  try { return await askSideOnce(system, first, name, shape); } catch (e) {
    if (again <= 0) throw e;
    return askSide(system, first, name, shape, again - 1);
  }
}

async function askSideOnce<T>(system: string, first: string, name: string,
  shape: z.ZodType<T>): Promise<T> {
  let got: unknown;
  side.calls += 1;
  const end = await session.run({ system, first, model: SIDE, tools: [{
    name, description: "Your answer, once.",
    inputSchema: z.toJSONSchema(shape) as Record<string, unknown> }],
  native: [], limits, signal: new AbortController().signal,
  emit: () => {}, dispatch: async (n, i) => {
    if (n === name && got === undefined) got = i;
    return { text: "Received.", images: [] };
  } });
  side.costMicros += end.costMicros;
  const p = shape.safeParse(got);
  if (!p.success) {
    throw new Error(`side model: ${end.reason} ${end.error ?? ""}`);
  }
  return p.data;
}

const Say = z.object({ say: z.string(), upload: z.array(z.string())
  .optional() });
function clientRules(p: Profile) {
  return [`You play a client in a chat with a web agency's onboarding `
    + `agent. ${p.persona}`, "", "Your hidden facts (never list them; "
    + "give one only when the agent's question touches it or it is "
    + "natural, in your own words, briefly):",
  ...p.hidden.map((h) => `- ${h.fact}`), "",
  "Write like a busy owner: one to three short sentences, English. If "
  + "asked something your facts do not cover, improvise plausibly or say "
  + "you will check. When the agent summarises and asks you to confirm, "
  + "confirm. " + (p.files.length ? `Files you hold: ${p.files.join(", ")}.`
    + " When the agent asks for photos, lists or documents, send them by "
    + "naming them in `upload` (with a few words in `say`)." : ""),
  p.site ? `Your current website: ${p.site}` : "You have no website."]
    .join("\n");
}

const host = marketingMemoryHost({ start: new Date().toISOString() });
const ports = { ...host.ports, site: liveSite() };
const cfg = { root: ROOT, session, model: MODEL, limits };
const reviewer = runnerIntakeReviewer(cfg, stats);
const verdicts: { enough: boolean; gaps: string[] }[] = [];
const chat = marketingIntakeChat({ ports,
  agent: runnerIntakeAgent(cfg, stats),
  reviewer: async (i) => {
    const v = await reviewer(i);
    verdicts.push(v);
    return v;
  },
  reader: createIntakeReader({ see: sdkSee(MODEL) }).reader,
  survey: { pages: 12, batch: 6, mapFiles: 3 } });

const spent = () => (stats.costMicros + side.costMicros) / 1e6;
const lines = [`# Live run: ${profile.id} (${profile.scenario}, `
  + `${profile.type})`, "", `Agent and reviewer: ${MODEL}, hidden-profile `
  + `client and scorer: ${SIDE}, all through the runner's signed-in `
  + "session (not metered by tools/lib/usage.mjs).", ""];
const say = (w: string, t: string) => lines.push(`**${w}:** ${t}`, "");
const CLIENT = "dune-sweets";
const start = await chat.start({ client: CLIENT, order: "o-live-1",
  service: "website" });
if (!start.ok) throw new Error(`start: ${start.message}`);
say("Agent", start.say);
let state = start.state;
let stopped = "";
for (let n = 0; n < MAX_TURNS && !state.ready; n++) {
  if (spent() > cap) { stopped = `stopped: cost ${spent()} over ${cap}`;
    break; }
  const talk = state.turns.map((t) => `${t.from === "agent" ? "Agent"
    : "You"}: ${t.text}`).join("\n");
  const c = await askSide(clientRules(profile), `${talk}\nYour reply:`,
    "say", Say);
  const files = (c.upload ?? []).filter((f) => profile.files.includes(f));
  say("Client", `${c.say}${files.length ? ` [uploads: ${files}]` : ""}`);
  const r = files.length ? await chat.upload(CLIENT, files.map((name) =>
    ({ name, bytes: readFileSync(path.join(HERE, "assets", name)) })),
  c.say) : await chat.reply(CLIENT, c.say);
  if (!r.ok) { say("(refused)", `${r.code}: ${r.message}`); stopped = r.code;
    break; }
  state = r.state; say("Agent", r.say);
}
const out: string[] = [];
let signed: unknown = null;
if (state.ready) {
  const c = await chat.confirm(CLIENT);
  const h = await chat.handOver(CLIENT);
  out.push(`confirm: ${c.ok ? "ok" : c.message}`,
    `hand-over: ${h.ok ? "ok" : h.message}`);
  if (h.ok) {
    signed = h.signed;
    writeFileSync(path.join(OUT, "signed-intake.json"),
      JSON.stringify(h.signed, null, 2) + "\n");
    out.push(`gate problems: ${JSON.stringify(
      signedIntakeProblems(h.signed))}`);
  }
} else out.push(`not ready: ${stopped || "turn limit"}`);

let score: { found: string[]; missed: string[];
  of: "signed intake" | "draft brief" } | null = null;
const scored = signed ?? { floor: state.floor, brief: state.brief,
  uploads: state.uploads.map((u) => u.name) };
if (Object.keys(state.brief).length > 0) {
  const Sc = z.object({ facts: z.array(z.object({ id: z.string(),
    inBrief: z.boolean() })) });
  const s = await askSide("You check whether facts are in a client "
    + "brief. A fact counts only if the brief states it (words may "
    + "differ). Judge the brief only.", JSON.stringify({
    hiddenFacts: profile.hidden, brief: scored }), "score", Sc);
  const got = new Set(s.facts.filter((f) => f.inBrief).map((f) => f.id));
  score = { of: signed ? "signed intake" : "draft brief",
    found: profile.hidden.filter((h) => got.has(h.id))
    .map((h) => h.id), missed: profile.hidden.filter((h) =>
    !got.has(h.id)).map((h) => h.id) };
  out.push(`hidden facts in the ${score.of}: ${score.found.length} of `
    + `${profile.hidden.length}; missed: ${score.missed.join(", ")}`);
}
const cost = { agentAndReviewerUsd: stats.costMicros / 1e6,
  sideModelsUsd: side.costMicros / 1e6, totalUsd: spent(),
  agentCalls: stats.calls, failedCalls: stats.failed,
  maxCallUsd: stats.maxCallMicros / 1e6, sideCalls: side.calls,
  packFilesRead: [...stats.packFilesRead].sort(),
  knowledgeHits: [...stats.knowledgeHits].sort(), verdicts,
  turnShapes: state.turns.filter((t) => t.from === "agent").map((t) =>
    marketingChatTurnShape(t.text)),
  perCall: stats.perCall.map((c) => ({ ...c,
    usd: c.costMicros / 1e6 })) };
out.push(`cost: ${JSON.stringify(cost)}`);
lines.push("## Outcome", "", ...out.map((o) => `- ${o}`), "");
writeFileSync(path.join(OUT, "transcript.md"), lines.join("\n"));
writeFileSync(path.join(OUT, "score.json"), JSON.stringify({ profile:
  profile.id, scenario: profile.scenario, score, cost, stopped }, null, 2)
  + "\n");
const st = await chat.state(CLIENT);
writeFileSync(path.join(OUT, "chat-state.json"), JSON.stringify(
  st.ok ? st.record : null, null, 2) + "\n");
console.log(out.join("\n"));
