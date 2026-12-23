// Live proof after review (LEDGER 4zq, 4kg), on an invented UAE client:
// a document in a website order, then a link and an answer in the social
// chat, one fact removed by them, and the next service (search) shows in
// its real prompt all that stands and not the removed line. Real seats;
// the invented client's page is a stand-in (it does not exist), and the
// real web reader is run once on a public page. Nothing is published.
// Run from packages/runner:
//   NODE_USE_ENV_PROXY=1 node --import tsx \
//     ../../lab/w-profile/live.ts <scratch folder>
import { writeFileSync } from "node:fs";
import path from "node:path";
import {
  marketingIntakeChat, marketingMemoryHost,
} from "../../packages/marketing/src/marketing";
import { marketingChatKey } from "../../packages/contract/src";
import { fileRecords } from "../../packages/worker-service/src/records";
import { runnerChatPeople, runnerSheetAsk }
  from "../../apps/web/src/server/chat-people";
import {
  fileLink, profileAct, profileOf, profilePort, type ProfileHost,
} from "../../apps/web/src/server/profile-node";
import { wishesOf } from "../../packages/host-prod/src/search-reach";
import { askOf } from "../../packages/host-prod/src/model-ask";
import {
  giveFacts,
} from "../../tools/lib/client-dossier.mjs";
import { marketingDossierData }
  from "../../packages/contract/src/marketing-dossier-read";
import { readUsage, spentUsd, withUsage } from "../../tools/lib/usage.mjs";

const work = path.resolve(process.argv[2]!);
const CLIENT = "sidr-post";
const JOB = "INT-w-profile-review";
const jobs = path.join(work, "jobs", "internal", JOB);
process.env["MF_JOBS_ROOT"] = path.join(work, "jobs");

const SHEET = ["Parcel Lockers (Sidr Post, Sharjah)",
  "A locker wall for the lobby of an apartment building.",
  "Who buys it: owners' association managers of towers in Sharjah.",
  "Today their security guard signs for parcels and keeps them behind "
  + "the desk in a paper book.",
  "Residents get a one-time code by WhatsApp and collect at any hour.",
  "The wall is installed in one morning and needs one power socket."]
  .join("\n");
const LINK = "https://sidr-post.example.ae/lockers";
const PAGE = "Sidr Post lockers. A chilled compartment keeps food and "
  + "medicine when a courier cannot reach a resident.";

const out: Record<string, unknown> = {};
// long texts as arrays of pieces, so the filed run keeps to 80 columns
const wrap = (v: unknown): unknown => typeof v === "string"
  ? v.length > 60 ? v.match(/[^]{1,55}/g) : v
  : Array.isArray(v) ? v.map(wrap) : v && typeof v === "object"
    ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, wrap(x)]))
    : v;
const host = marketingMemoryHost({ start: new Date().toISOString() });
const records = fileRecords(path.join(work, "service"));
const people = runnerChatPeople("claude-sonnet-5-6");
const h: ProfileHost = { ports: host.ports, records,
  reader: people.reader, ask: runnerSheetAsk };
const port = profilePort({ ...h, page: async () => PAGE });
const chat = marketingIntakeChat({ ports: host.ports, profile: port,
  agent: people.agent, reviewer: people.reviewer, reader: people.reader });
const run = <T>(step: string, role: string, fn: () => Promise<T>) =>
  withUsage({ job: JOB, step, role, service: "social-content",
    dir: jobs, preBrief: true }, fn);
const must = <T extends { ok: boolean; message?: string }>(r: T) => {
  if (!r.ok) throw new Error(r.message);
  return r;
};
const standing = async () => (await profileOf(h, CLIENT)).facts
  .filter((f) => !f.removedAt && !f.replacedBy && !f.unconfirmed);

await run("intake", "client-onboarding", async () => {
  must(await chat.start({ client: CLIENT, order: "o-site",
    service: "website" }));
  must(await chat.upload(`${CLIENT}/website`, [{ name: "lockers.txt",
    bytes: new TextEncoder().encode(`[Page 1, taken]\n${SHEET}`) }],
  "Here is our product sheet."));
  must(await chat.start({ client: CLIENT, order: "o-social",
    service: "organic-social" }));
  const r = must(await chat.reply(`${CLIENT}/organic-social`,
    `Our page is ${LINK} . And one thing: we never deliver on Fridays.`));
  out["socialAgentSaid"] = (r as { say?: string }).say;
  const web = await host.ports.store.get(CLIENT, "intake-chat",
    marketingChatKey(CLIENT, "website"));
  out["websiteTurns"] = web.ok ? web.record.turns.filter((t) =>
    t.from === "client").map((t) => t.text.slice(0, 80)) : [];
  // the real reader, on a public page that is not the client's
  await fileLink(h, CLIENT, { url: "https://example.com/", words:
    "a page I came across", order: "o-social",
  service: "organic-social" });
});

const before = await standing();
const gone = before.find((f) => /one morning|socket/i.test(f.say));
if (!gone) throw new Error("the line to remove was not filed");
await profileAct(h, CLIENT, { kind: "remove", id: gone.id });
const stands = await standing();
const held = await profileOf(h, CLIENT);
out["documents"] = held.documents.map((d) => ({ name: d.name,
  kind: d.kind, why: d.why, facts: d.sheet?.facts, pages: d.pages }));
out["removed"] = gone.say;
out["standing"] = stands.map((f) => ({ area: f.area, say: f.say,
  from: f.source.kind }));

let prompt = "";
const ask = await askOf(process.env, { job: "INT-w-profile-search",
  capEnv: "MARKETING_SEARCH_CAP_USD", service: "seo-geo" });
if (!ask) throw new Error("no model door");
const SITE = "https://sidr-post.example.ae/";
out["search"] = await wishesOf({ ask: async (q) => {
  prompt ||= `${q.system}\n${q.task}`;
  return ask(q);
}, profile: async (c) => (await giveFacts(records, c)).block,
pages: [{ id: 1, link: `${SITE}lockers`, title: "Lockers" }] as never,
order: { id: "S-1", client: CLIENT, site: SITE, set: { items: [{
  id: "title-missing", evidence: [{ url: `${SITE}lockers` }] }] } } as never,
}).then((made) => ({ made }), (e: Error) => ({ stopped: e.message }));
out["searchPrompt"] = prompt;
const missing = stands.filter((f) =>
  !prompt.includes(marketingDossierData(f.say))
  && !prompt.includes(JSON.stringify(f.say).slice(1, -1)));
out["standingNotInPrompt"] = missing.map((f) => f.say);
// the words of the removed line, however they are put
out["removedInPrompt"] = /one morning/i.test(prompt);
const lines = [jobs, path.join(work, "jobs", "internal",
  "INT-w-profile-search")].flatMap((d) => readUsage(d));
out["spend"] = { calls: lines.length, usd: spentUsd(lines),
  models: [...new Set(lines.map((l: { model: string }) => l.model))] };
writeFileSync(path.resolve("../../docs/verification/"
  + "client-profile-review-live.json"),
`${JSON.stringify(wrap(out), null, 1)}\n`);
console.log(JSON.stringify({ standing: stands.length,
  notInPrompt: out["standingNotInPrompt"], removed: out["removed"],
  removedInPrompt: out["removedInPrompt"], spend: out["spend"],
  documents: out["documents"] }, null, 1));
process.exit(0);
