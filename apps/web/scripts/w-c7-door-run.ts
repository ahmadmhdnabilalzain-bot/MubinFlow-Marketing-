// One chat through the model door, live (LEDGER 4su, 4kg): the real
// production route (`runChat`, which names job, step and role for the
// door) with the real client-onboarding and account-manager agents,
// for the search service of a fictional Sharjah furniture workshop.
// The usage lines the door wrote are printed: each call's knowledge
// and rules version. Hard cap USD 0.50. Nothing real is touched.
// Usage: MF_JOBS_ROOT=<dir> NODE_USE_ENV_PROXY=1 tsx scripts/w-c7-door-run.ts
import path from "node:path";
import { jobWorld, CLIENT } from "../tests/job-world";
import { runnerChatPeople } from "../src/server/chat-people";
import { runChat, setChatPeople, viewChat } from "../src/server/chat";
import {
  readUsage, spentUsd, writeCap,
} from "../../../tools/lib/usage.mjs";

const say = (s: string) => console.log(s);
const SERVICE = "search-optimisation";
const root = process.env["MF_JOBS_ROOT"];
if (!root) throw new Error("set MF_JOBS_ROOT");
const slug = String(CLIENT).toLowerCase().replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");
const dir = path.join(root, "internal", `INT-intake-${slug}`);
writeCap(dir, 0.5);
const w = await jobWorld();
setChatPeople(runnerChatPeople("claude-sonnet-5-6"));
const r = await w.w.flow.choose(CLIENT, "lean",
  { start: "2027-02-01", days: 30 }, SERVICE);
if (!r.ok) throw new Error(r.code);
const act = (a: object) => runChat({ client: CLIENT, service: SERVICE,
  ...a } as never);
say("START: " + JSON.stringify(await act({ kind: "start",
  order: r.order.id })));
const LINES = ["We are Al Noor Furniture Workshop, a family business in "
  + "Sharjah since 2009. Our site is example.com and we want to be "
  + "found for custom majlis furniture in Sharjah, Dubai and Ajman. "
  + 
"We sell handmade majlis seating and cabinets to families furnishing a "
  + "majlis, and to hotels and offices. The contact is Khalid, "
  + "050 123 4567. The one thing that makes us different is that every "
  + "piece is made by hand in our own workshop, not imported.",
"The site is on WordPress; our nephew looks after it and can make the "
  + "changes you tell him. Arabic and English both matter, most "
  + "customers search in Arabic. We want the changes done within a "
  + "month, and we will give the access details when you ask.",
"We want more enquiries, by phone and WhatsApp: about 10 a month now "
  + "and 30 within six months. The priorities are majlis sets and "
  + "custom cabinets, and the places are Sharjah, Dubai and Ajman. "
  + "No licence number is needed for the site.",
"One workshop only, in Sharjah, and it has a Google Business Profile. "
  + "Please lean on route (a), local visibility first, then guides.",
"We can start on Sunday 3 January 2027. The nephew is the developer.",
"Page copy and customer reviews: need. Photos of our pieces: have. "
  + "Logo: have.",
"My nephew holds Search Console, analytics and the WordPress editor; "
  + "I hold the Google Business Profile.",
"Yes, that is all correct. Please read it all back so I can approve.",
"Yes, that is right."];

const spent = () => spentUsd(readUsage(dir));
for (const [n, line] of LINES.entries()) {
  if (spent() > 0.4) break;
  const o = await act({ kind: "reply", text: line });
  const v = await viewChat(CLIENT, SERVICE);
  say(`\nCLIENT ${n + 1}: ${line.slice(0, 80)}...\nAGENT: ${(v?.turns
    .at(-1)?.text ?? "").slice(0, 300)}\n[ok=${(o as { ok: boolean }).ok}`
    + ` ready=${v?.ready}]`);
  if (v?.ready) break;
}
const v = await viewChat(CLIENT, SERVICE);
if (v?.ready) {
  say("CONFIRM: " + JSON.stringify(await act({ kind: "confirm",
    text: "Confirmed" })));
  say("HAND-OVER: " + JSON.stringify(await act({ kind: "hand-over" })));
}
say("\nTHE DOOR'S USAGE LINES (" + dir + ")");
for (const l of (readUsage(dir) as Record<string, any>[]).filter((x) =>
  x.outcome !== "pending")) {
  say(JSON.stringify({ step: l.step, role: l.role, agent: l.agent,
    outcome: l.outcome, costUsd: l.costUsd, packs: (l.packs ?? [])
      .length, rules: l.rules?.version ?? l.rulesVersion ?? null,
    brief: l.briefHash ?? null }));
}
say(`\ntotal USD ${spent().toFixed(3)} (cap 0.50)`);
await w.kit.close();
process.exit(0);
