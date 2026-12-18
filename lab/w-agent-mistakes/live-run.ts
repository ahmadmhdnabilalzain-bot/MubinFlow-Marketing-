// Live run of LEDGER 4pt am-1 (4kg): the real intake chat, the real
// client-onboarding agent and the real intake reader. A made-up UAE
// shop opens a chat, then uploads three files, one of which cannot be
// read. The reply must name exactly the record's facts. Run from
// packages/runner:
//   NODE_USE_ENV_PROXY=1 node --import tsx \
//     ../../lab/w-agent-mistakes/live-run.ts
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  marketingFactsText, marketingIntakeChat, marketingMemoryHost,
  marketingTurnFiles, marketingUploadFaults,
} from "../../packages/marketing/src/marketing";
import {
  newStats, runnerIntakeAgent, runnerIntakeReviewer, sdkSession,
} from "../../packages/runner/src";
import {
  createIntakeReader, sdkSee,
} from "../../packages/intake-reader/src";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const MODEL = "claude-sonnet-5-5";
const stats = newStats();
const limits = { maxTurns: 12, maxSeconds: 240, maxCostMicros: 150_000 };
const cfg = { root: ROOT, session: sdkSession(), model: MODEL, limits };
const host = marketingMemoryHost({ start: new Date().toISOString() });
const agent = runnerIntakeAgent(cfg, stats);
const seen: { notice?: string; files: unknown }[] = [];
const tries: string[] = [];
const chat = marketingIntakeChat({ ports: host.ports,
  agent: async (i) => {
    seen.push({ ...(i.notice ? { notice: i.notice } : {}),
      files: i.turnFiles });
    const t = await agent(i);
    tries.push(`${i.turnFiles.length > 0 ? "[upload turn] " : ""}${t.say}`);
    return t;
  },
  reviewer: runnerIntakeReviewer(cfg, stats),
  reader: createIntakeReader({ see: sdkSee(MODEL) }).reader });

const enc = (s: string) => new TextEncoder().encode(s);
const FILES = [
  { name: "menu.csv", bytes: enc("item,price AED\nSaudi Ajwa dates 500g,"
    + "45\nKhalas dates 1kg,60\nCardamom coffee 250g,38\n") },
  { name: "our-story.txt", bytes: enc("Al Noor Dates began in 2019 in "
    + "Sharjah. We roast our own dates and grind Arabic coffee fresh "
    + "each week.") },
  { name: "logo.psd", bytes: new Uint8Array([0x38, 0x42, 0x50, 0x53, 1, 2,
    3, 4, 5]) },
];
const CLIENT = "al-noor-dates";
const log: string[] = ["# Live run: am-1 upload facts", "",
  `Agent and reviewer ${MODEL}; the real chat, agent and intake reader.`,
  "Client: a made-up shop (Al Noor Dates, Sharjah), scripted.", ""];
const say = (w: string, t: string) => log.push(`**${w}:** ${t}`, "");
const s = await chat.start({ client: CLIENT, order: "o-live-am1",
  service: "website" });
if (!s.ok) throw new Error(s.message);
say("Agent", s.say);
const words1 = "We sell roasted dates and Arabic coffee from a small shop "
  + "in Sharjah. I'm Layla, 0501234567. We have no website. English and "
  + "Arabic please.";
say("Client", words1);
const r1 = await chat.reply(CLIENT, words1);
if (!r1.ok) throw new Error(`${r1.code}: ${r1.message}`);
say("Agent", r1.say);
const words2 = "Here are our menu, our story and our logo.";
say("Client", `${words2} [uploads: ${FILES.map((f) => f.name)}]`);
const r2 = await chat.upload(CLIENT, FILES, words2);
const out: string[] = [];
if (!r2.ok) {
  say("(refused, never shown to the client)", `${r2.code}: ${r2.message}`);
  out.push(`upload turn refused: ${r2.code}`);
} else {
  say("Agent", r2.say);
  const files = seen.at(-1)!.files as ReturnType<typeof marketingTurnFiles>;
  out.push(`record: ${marketingFactsText(files)}`,
    `faults in the shown reply: ${JSON.stringify(
      marketingUploadFaults(r2.say, files, r2.state.uploads.length))}`);
}
log.push("## Every reply the agent wrote on the upload turn", "",
  ...tries.filter((t) => t.startsWith("[upload turn]")).map((t, n) =>
    `${n + 1}. ${t.replace("[upload turn] ", "")}\n`));
out.push(`agent calls: ${seen.length}; asked again with the facts: ${
  seen.filter((x) => x.notice?.includes("The facts")).length}`,
`cost USD: ${stats.costMicros / 1e6} (${stats.calls} runs)`);
log.push("## Outcome", "", ...out.map((o) => `- ${o}`), "",
  "## What the agent was given on the upload turn", "", "```json",
  JSON.stringify(seen.at(-1)?.files ?? seen.at(-1), null, 1), "```", "");
writeFileSync(path.join(HERE, "live-run.md"), log.join("\n"));
console.log(out.join("\n"));
