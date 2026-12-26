// One turn of the real intake chat for order mubinflow-ae-site (LEDGER
// 4lc, 4kg), run in separate processes so the lead can type the client's
// words between turns. The client's text is read from a file, verbatim.
// State is kept in lab/w-site-mubinflow/intake/chat-state.json.
//   cd packages/runner && NODE_USE_ENV_PROXY=1 node --import tsx \
//     ../../lab/w-site-mubinflow/intake-turn.ts start|reply|upload|
//     confirm|handover|show [textfile] [file,file]
import { mkdirSync, readFileSync, writeFileSync, existsSync, appendFileSync }
  from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  marketingIntakeChat, marketingMemoryHost,
} from "../../packages/marketing/src/marketing";
import {
  newStats, runnerIntakeAgent, runnerIntakeReviewer, sdkSession,
  type ModelSession,
} from "../../packages/runner/src";
import { gatedCommand, withUsage } from "../../tools/lib/usage.mjs";
import { signedIntakeProblems } from "../../tools/lib/intake-gate.mjs";
import { createIntakeReader, sdkSee } from "../../packages/intake-reader/src";
import { liveSite } from "../w-intake-chat/live-site.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const OUT = path.join(HERE, "intake");
const JOBDIR = path.join(ROOT, "jobs", "mubinflow-ae-site", "internal",
  "INT-mubinflow-ae-site");
const BRAND = path.join(ROOT, "docs", "briefs", "site-v3-client", "brand");
const MODEL = "claude-sonnet-5-5";
const CLIENT = "mubinflow-ae-site";
const [cmd = "show", textFile, filesArg] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const STATE = path.join(OUT, "chat-state.json");
const LOG = path.join(OUT, "transcript.md");
const log = (w: string, t: string) => appendFileSync(LOG, `**${w}:** ${t}\n\n`);

let step = cmd;
const inner: ModelSession = sdkSession();
const session: ModelSession = { run: (r) => {
  let end!: Awaited<ReturnType<ModelSession["run"]>>;
  return withUsage({ job: "INT-mubinflow-ae-site", step, role: "client-onboarding",
    dir: JOBDIR }, () => gatedCommand({ provider: "anthropic",
    model: MODEL, estimateUsd: 0.12 }, async () => {
    end = await inner.run(r);
    return { costUsd: end.costMicros / 1e6, units: {
      tokensIn: end.usage.inputTokens + end.usage.cachedTokens,
      tokensOut: end.usage.outputTokens } };
  }).then(() => end));
} };
const limits = { maxTurns: 12, maxSeconds: 240, maxCostMicros: 150_000 };
const stats = newStats();
const host = marketingMemoryHost({ start: new Date().toISOString() });
const ports = { ...host.ports, site: liveSite() };
const cfg = { root: ROOT, session, model: MODEL, limits };
const reviewer = runnerIntakeReviewer(cfg, stats);
// The file reader, as the production host wires it; a picture is seen by
// a model, so that call is metered like every other paid call.
const see = sdkSee(MODEL);
const reader = createIntakeReader({ see: (r) => {
  let end!: Awaited<ReturnType<typeof see>>;
  return withUsage({ job: "INT-mubinflow-ae-site", step: "read-file",
    role: "client-onboarding", dir: JOBDIR }, () => gatedCommand({
    provider: "anthropic", model: MODEL, estimateUsd: 0.05 }, async () => {
    end = await see(r);
    return { costUsd: end.costMicros / 1e6, units: {} };
  }).then(() => end));
} });
const chat = marketingIntakeChat({ ports, reader: reader.reader, agent: runnerIntakeAgent(cfg, stats),
  reviewer: async (i) => { step = "review"; const v = await reviewer(i);
    log("(reviewer)", JSON.stringify(v)); return v; } });

const text = textFile ? readFileSync(textFile, "utf8").replace(/\n$/, "") : "";
async function save() {
  const st = await chat.state(CLIENT);
  writeFileSync(STATE, JSON.stringify(st.ok ? st.record : null, null, 2)
    + "\n");
}
function show(r: any) {
  if (!r.ok) { console.log(`REFUSED ${r.code}: ${r.message}`); return; }
  console.log(`status=${r.state.status} ready=${r.state.ready}`);
  console.log(`AGENT SAYS:\n${r.say}`);
}
if (cmd !== "start" && existsSync(STATE)) {
  const held = JSON.parse(readFileSync(STATE, "utf8"));
  const seed = await ports.store.create(CLIENT, "intake-chat", held);
  if (!seed.ok) throw new Error(`resume: ${seed.message}`);
  const r = await chat.resume(CLIENT);
  if (!r.ok) throw new Error(`resume: ${r.message}`);
}
step = cmd;
if (cmd === "start") {
  const r = await chat.start({ client: CLIENT, order: "mubinflow-ae-site",
    service: "website" });
  if (r.ok) log("Agent", r.say);
  show(r);
} else if (cmd === "reply" || cmd === "upload" || cmd === "confirm") {
  log("Client (the lead, verbatim)", text
    + (filesArg ? ` [uploads: ${filesArg}]` : ""));
  const r = cmd === "confirm" ? await chat.confirm(CLIENT, text)
    : cmd === "upload" ? await chat.upload(CLIENT, filesArg!.split(",")
      .map((name) => ({ name: path.basename(name), bytes: readFileSync(path.join(
        name === "source.js" || name === "palette.css" || name.includes("/")
          ? path.dirname(BRAND) : BRAND, name)) })),
    text) : await chat.reply(CLIENT, text);
  if (r.ok) log("Agent", r.say); else log("(refused)", `${r.code}: ${r.message}`);
  show(r);
} else if (cmd === "reopen") {
  const r = await chat.reopen(CLIENT, text);
  log(r.ok ? "(reopened)" : "(refused)", r.ok ? text
    : `${r.code}: ${r.message}`);
  show(r);
} else if (cmd === "handover") {
  const h = await chat.handOver(CLIENT);
  if (!h.ok) console.log(`REFUSED ${h.message}`);
  else {
    writeFileSync(path.join(OUT, "signed-intake.json"),
      JSON.stringify(h.signed, null, 2) + "\n");
    console.log(`signed. gate problems: ${JSON.stringify(
      signedIntakeProblems(h.signed))}`);
    console.log(`sector: ${h.signed.sector} (${h.signed.sectorWords}) new=${
      h.signed.sectorNew}`);
  }
} else { console.log(readFileSync(LOG, "utf8")); }
await save();
