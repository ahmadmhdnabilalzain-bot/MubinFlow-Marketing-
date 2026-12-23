// Live proof of the client's one profile (LEDGER 4zq, 4kg). An invented
// UAE client uploads two documents in a website order (one per
// product), then opens a social order. Real seats: the fact sheet's two,
// the onboarding agent and the social writer. Nothing is published and
// nobody is contacted. Run from packages/runner:
//   NODE_USE_ENV_PROXY=1 node --import tsx \
//     ../../lab/w-profile/prove.ts <scratch folder>
import { writeFileSync } from "node:fs";
import path from "node:path";
import {
  marketingIntakeChat, marketingMemoryHost,
} from "../../packages/marketing/src/marketing";
import { fileRecords } from
  "../../packages/worker-service/src/records";
import { runnerChatPeople, runnerSheetAsk } from
  "../../apps/web/src/server/chat-people";
import { profilePort, profileOf } from
  "../../apps/web/src/server/profile-node";
import { claudeAsk } from "../../tools/lib/claude-ask.mjs";
import { loopWriter } from "../../tools/lib/social-loop.mjs";
import {
  briefWithProfile, giveFacts,
} from "../../tools/lib/client-dossier.mjs";
import {
  productOfOrder, storeOlder,
} from "../../tools/lib/client-dossier-store.mjs";
import { readUsage, spentUsd, withUsage } from "../../tools/lib/usage.mjs";

const work = path.resolve(process.argv[2]!);
const MODEL = "claude-sonnet-5-6";
const CLIENT = "sidr-post";
const JOB = "INT-w-profile";
const jobs = path.join(work, "jobs", JOB);
process.env["MF_JOBS_ROOT"] = path.dirname(jobs);

const LOCKERS = [`Parcel Lockers: capabilities (Sidr Post, Sharjah)`,
  "A locker wall for the lobby of an apartment building.",
  "Who buys it: owners' association managers of towers in Sharjah and "
  + "Ajman.",
  "Today their security guard signs for parcels and keeps them behind "
  + "the desk in a paper book.",
  "Residents get a one-time code by WhatsApp and collect at any hour.",
  "A courier who cannot reach a resident leaves the parcel in a chilled "
  + "compartment, so food and medicine keep.",
  "The wall is installed in one morning and needs one power socket.",
  "We do not rent it by the month to single households."].join("\n");
const MAILROOM = [`Mailroom Desk: capabilities (Sidr Post)`,
  "Software for the mailroom of a large office.",
  "Who buys it: facilities managers of bank and government offices.",
  "Every letter is scanned at the door and routed to a named person.",
  "Signed-for post keeps a photograph of the signature."].join("\n");

const out: Record<string, unknown> = {};
const host = marketingMemoryHost({ start: new Date().toISOString() });
const records = fileRecords(path.join(work, "service"));
const people = runnerChatPeople(MODEL);
const port = profilePort({ ports: host.ports, records,
  reader: people.reader, ask: runnerSheetAsk });
const chat = marketingIntakeChat({ ports: host.ports, profile: port,
  agent: async (i) => {
    if (i.state.service === "organic-social") {
      (out["socialAgentWasShown"] as unknown[] ?? (out[
        "socialAgentWasShown"] = [] as unknown[])).push(i.profile);
    }
    return people.agent(i);
  },
  reviewer: people.reviewer, reader: people.reader });
const run = <T>(step: string, role: string, fn: () => Promise<T>) =>
  withUsage({ job: JOB, step, role, service: "social-content",
    dir: jobs, preBrief: true }, fn);
const must = <T extends { ok: boolean; message?: string }>(r: T) => {
  if (!r.ok) throw new Error(r.message);
  return r;
};

await run("intake", "client-onboarding", async () => {
  must(await chat.start({ client: CLIENT, order: "o-site",
    service: "website" }));
  const enc = (s: string) => new TextEncoder().encode(
    `[Page 1, text layer]\n${s}`);
  const up = must(await chat.upload(`${CLIENT}/website`, [
    { name: "parcel-lockers.txt", bytes: enc(LOCKERS) },
    { name: "mailroom-desk.txt", bytes: enc(MAILROOM) }],
    "Here are our two product sheets."));
  out["websiteAgentSaid"] = (up as { say?: string }).say;
  const held = await profileOf({ ports: host.ports, records }, CLIENT);
  out["profile"] = { products: held.products, documents:
    held.documents.map((d) => ({ name: d.name, why: d.why,
      facts: d.sheet?.facts, addedByCheck: d.sheet?.added })),
    facts: held.facts.map((f) => ({ area: f.area, product: f.product,
      say: f.say, from: f.source.kind, page: f.source.page })) };
  must(await chat.start({ client: CLIENT, order: "o-social",
    service: "organic-social" }));
  const r = must(await chat.reply(`${CLIENT}/organic-social`, "I want "
    + "social posts for Parcel Lockers. What do you already know, and "
    + "what else do you need?"));
  out["socialAgentSaid"] = (r as { say?: string }).say;
});

const product = await productOfOrder(host.ports.store, CLIENT, "o-social");
out["socialOrderProduct"] = product ?? null;
const brief = await briefWithProfile(records, CLIENT, {
  business: "Sidr Post", sector: "logistics in the United Arab Emirates",
  goals: "enquiries", tone: "plain and warm", languages: ["en"] },
{ older: storeOlder(host.ports.store),
  product: product ?? "Parcel Lockers" });
out["writerBrief"] = brief;
let call = "";
await run("write", "copywriter", async () => {
  const writer = loopWriter(async (q: { task: string }) => {
    if (!call) call = q.task;
    return claudeAsk(q);
  });
  out["written"] = await writer(brief, ["2027-01-05"], "instagram",
    undefined).catch((e: Error) => ({ held: e.message }));
});
out["writerCall"] = call.slice(call.indexOf("<brief>"));
out["writerCallHas"] = Object.fromEntries(["locker", "code", "chilled",
  "association", "mailroom", "letter", "signature"].map((w) => [w,
  call.toLowerCase().includes(w)]));
out["otherTenant"] = await giveFacts(records, "another-client",
  { older: storeOlder(host.ports.store) });
const lines = readUsage(jobs);
out["spend"] = { calls: lines.length, usd: spentUsd(lines),
  models: [...new Set(lines.map((l: { model: string }) => l.model))] };
writeFileSync(path.resolve("../../docs/verification/"
  + "client-profile-live.json"), `${JSON.stringify(out, null, 1)}\n`);
console.log(JSON.stringify({ has: out["writerCallHas"],
  product: out["socialOrderProduct"], spend: out["spend"] }, null, 1));
