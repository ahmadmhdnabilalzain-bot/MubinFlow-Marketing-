// The live run of the intake chat (LEDGER 4kg, 4lm steps 1 to 3): the
// real chat loop, the real survey of a real public website, a model
// as the onboarding agent and a model as an invented client, both
// through the metered gateway (job INT-intake-chat, cap 0.50 USD).
//   NODE_USE_ENV_PROXY=1 node --import tsx lab/w-intake-chat/live.mjs
import fs from "node:fs";
import path from "node:path";
import {
  marketingIntakeAgent, marketingIntakeChat, marketingMemoryHost,
} from "../../packages/marketing/src/marketing/index.ts";
import {
  jobDir, readUsage, spentUsd, writeCap,
} from "../../tools/lib/usage.mjs";
import { signedIntakeProblems } from "../../tools/lib/intake-gate.mjs";
import { liveSite } from "./live-site.mjs";
import { JOB, MODEL, gatewayModel } from "./live-model.mjs";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.join(HERE, "jobs");
const OUT = path.join(HERE, "live");
const SITE = "https://frenchbakery.cafe/";
const CLIENT = "dune-sweets";
const MAX_TURNS = 24;
fs.mkdirSync(OUT, { recursive: true });
writeCap(jobDir(ROOT, JOB), 0.50);

const PERSONA = [
  "You play a client in a chat with an agency's onboarding agent. You are",
  "Mariam, the owner of a small cake and pastry shop in Dubai (an invented",
  "business). Your current website is " + SITE + " . You order a new",
  "website. Answer as a busy owner: one or two short sentences, in",
  "English, only what was asked, never the whole list at once. Facts you",
  "may give when asked: the shop sells custom cakes and pastries to",
  "families and office orders in Dubai; the goal is more online orders;",
  "you want English and Arabic; pages: home, shop, about, contact; you",
  "have a logo and a gold and cream colour scheme; contact by form and",
  "WhatsApp; you approve the work yourself; you want the new site to",
  "replace most of the old text but keep product names; you have no",
  "special legal needs and no lawyer. Say your current website address",
  "when asked about it. When the agent summarises and asks you to",
  "confirm, reply that it is right. Do not invent other facts: say you",
  "will check.",
].join(" ");

const agentModel = gatewayModel(ROOT, "client-onboarding", "intake-chat-agent");
const clientModel = gatewayModel(ROOT, "intake-lab-client",
  "intake-chat-client", "gemini-3.8-flash");
const host = marketingMemoryHost({ start: new Date().toISOString() });
const ports = { ...host.ports, site: liveSite() };
const agent = marketingIntakeAgent(agentModel);
const chat = marketingIntakeChat({ ports, agent,
  survey: { pages: 12, batch: 6, mapFiles: 3 } });

const lines = [`# Live run: the intake chat`, "",
  `Site surveyed: ${SITE} (read only). Agent: ${MODEL}, invented client: ` +
  "gemini-3.8-flash, both through the metered gateway.", ""];
const say = (who, t) => lines.push(`**${who}:** ${t}`, "");

const s = await chat.start({ client: CLIENT, order: "o-live-1",
  service: "website" });
if (!s.ok) throw new Error(`start: ${s.message}`);
say("Agent", s.say);
let last = s.state;
for (let n = 0; n < MAX_TURNS && !last.ready; n++) {
  const talk = last.turns.map((t) => `${t.from === "agent" ? "Agent"
    : "You"}: ${t.text}`).join("\n");
  const words = (await clientModel(PERSONA, talk + "\nYou:")).trim()
    .replace(/^You:\s*/i, "");
  say("Client", words);
  let r = await chat.reply(CLIENT, words);
  if (!r.ok && r.code === "agent-refused") {
    say("(agent refused, tried again)", r.message.slice(0, 200));
    r = await chat.resume(CLIENT);
  }
  if (!r.ok) { say("(refused)", `${r.code}: ${r.message}`); break; }
  last = r.state; say("Agent", r.say);
}
const outcome = [];
if (last.ready) {
  const c = await chat.confirm(CLIENT);
  outcome.push(`confirm: ${c.ok ? "ok" : c.message}`);
  const h = await chat.handOver(CLIENT);
  outcome.push(`hand-over: ${h.ok ? "ok" : h.message}`);
  if (h.ok) {
    fs.writeFileSync(path.join(OUT, "signed-intake.json"),
      JSON.stringify(h.signed, null, 2) + "\n");
    outcome.push("gate problems: " + JSON.stringify(
      signedIntakeProblems(h.signed)));
  }
} else outcome.push("the chat did not reach ready within the turn limit");
const usage = readUsage(jobDir(ROOT, JOB));
outcome.push(`calls: ${usage.length}, spent USD ${spentUsd(usage)}`);
lines.push("## Outcome", "", ...outcome.map((o) => `- ${o}`), "");
fs.writeFileSync(path.join(OUT, "transcript.md"), lines.join("\n"));
const st = await chat.state(CLIENT);
fs.writeFileSync(path.join(OUT, "chat-state.json"),
  JSON.stringify(st.ok ? st.record : null, null, 2) + "\n");
console.log(outcome.join("\n"));
