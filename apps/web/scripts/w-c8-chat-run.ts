// One chat through the model door, live (LEDGER 4su, 4kg): the real
// production route (`runChat`, which names job, step and role for the
// door) with the real client-onboarding and account-manager agents,
// for the search service of a fictional Sharjah furniture workshop.
// The usage lines the door wrote are printed: each call's knowledge
// and rules version. Hard cap USD 0.60. Nothing real is touched.
// Usage: MF_JOBS_ROOT=<dir> NODE_USE_ENV_PROXY=1 tsx scripts/w-c8-chat-run.ts
import path from "node:path";
import { plantBrief } from "../../../tools/lib/brief-fixture.mjs";
import { marketingModelOf } from "@payroll/contract";
import { doorSession, sdkSession } from "@payroll/marketing-runner";
import { withUsage } from "../../../tools/lib/usage.mjs";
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
writeCap(dir, 0.6);
// Claude is uncapped by the owner (4nd), so the cap file above is not
// read for it: the run's own budget is, and the gateway refuses a call
// before it starts when what is spent plus its estimate would cross it.
process.env["MF_RUN_BUDGET_USD"] = "0.6";
const w = await jobWorld();
setChatPeople(runnerChatPeople("claude-sonnet-5-6"));
const r = await w.w.flow.choose(CLIENT, "lean",
  { start: "2027-02-01", days: 30 }, SERVICE);
if (!r.ok) throw new Error(r.code);
const act = (a: object) => runChat({ client: CLIENT, service: SERVICE,
  ...a } as never);
say("START: " + JSON.stringify(await act({ kind: "start",
  order: r.order.id })));
// The client answers what was asked, from one sheet of facts: the
// agent's last message picks which facts it hears (no guessing).
const FACTS: [RegExp, string][] = [
  [/name|number|reach|contact/i, "I am Khalid, 050 123 4567."],
  [/buyer|customers? (are|is)|who buys/i, "Families furnishing a majlis, "
    + "and hotels and offices."],
  [/bring|calls|bookings|enquir|goal/i, "More enquiries by phone and "
    + "WhatsApp: about 10 a month now, 30 within six months."],
  [/competitor|pick you|different/i, "Competitors: Majlis House and "
    + "Sharjah Sofas. We are different: every piece is handmade in our "
    + "own workshop."],
  [/sites|admire|taste|feel|look|rank/i, "I like example.com/cakes for "
    + "its warm, calm feel; no other sites."],
  [/priorit|product|offer/i, "Majlis sets and custom cabinets."],
  [/locat|area|where|google business|workshop/i, "Sharjah, Dubai and "
    + "Ajman; one workshop in Sharjah with a Google Business Profile."],
  [/language|arabic/i, "Arabic and English, Arabic first."],
  [/access|search console|analytics|editor|developer|wordpress|platform/i,
    "WordPress; my nephew is the developer and holds Search Console, "
    + "analytics and the editor; I hold the Google Business Profile."],
  [/copy|photos|logo|reviews/i, "Page copy and reviews: we need them. "
    + "Photos and logo: we have them."],
  [/start|launch|when|date|deadline|month/i, "Start Sunday 3 January "
    + "2027, finished within a month."],
  [/route|lean on|direction|first\?/i, "Local visibility first, then "
    + "guides."],
  [/licen|permit/i, "No licence number is needed."],
];
const reply = (agentSaid: string) => {
  const hit = FACTS.filter(([re]) => re.test(agentSaid)).map(([, t]) => t);
  return hit.length > 0 ? hit.join(" ") : "Yes, that is right.";
};
let said = "";
const spent = () => spentUsd(readUsage(dir));
let first = true;
for (let n = 0; n < 12 && spent() < 0.5; n++) {
  const line = first ? "We are Al Noor Furniture Workshop, a family "
    + "business in Sharjah since 2009, making majlis furniture by hand. "
    + "Our site is example.com." : reply(said);
  first = false;
  const o = await act({ kind: "reply", text: line });
  const v = await viewChat(CLIENT, SERVICE);
  said = v?.turns.at(-1)?.text ?? "";
  say(`\nCLIENT ${n + 1}: ${line.slice(0, 120)}\nAGENT: ${said.slice(0,
    260)}\n[ok=${(o as { ok: boolean }).ok} ready=${v?.ready}`
    + ` calls so far ${readUsage(dir).length}]`);
  if (v?.ready) break;
}
const v = await viewChat(CLIENT, SERVICE);
if (v?.ready) {
  say("CONFIRM: " + JSON.stringify(await act({ kind: "confirm",
    text: "Confirmed" })));
  say("HAND-OVER: " + JSON.stringify(await act({ kind: "hand-over" })));
  // the brief exists now: the order's signed brief goes in the jobs
  // root, and one small call on the order carries its hash
  plantBrief(root, r.order.id, { envelope: { client: CLIENT } });
  const ses = doorSession(sdkSession(), {
    model: marketingModelOf("account-manager"),
    estimateUsd: 0.05 });
  await withUsage({ job: `INT-intake-${slug}`, step: "brief-check",
    role: "account-manager", order: r.order.id }, () => ses.run({
    system: "Answer in one word.", first: "Say OK.", tools: [],
    model: marketingModelOf("account-manager"), native: [], signal:
      new AbortController().signal, limits: { maxTurns: 1,
        maxSeconds: 60, maxCostMicros: 50_000 },
    dispatch: async () => ({ text: "", images: [] }), emit: () => {} }));
}
say("\nTHE DOOR'S USAGE LINES (" + dir + ")");
for (const l of (readUsage(dir) as Record<string, any>[]).filter((x) =>
  x.outcome !== "pending")) {
  say(JSON.stringify({ step: l.step, role: l.role, outcome: l.outcome,
    costUsd: l.costUsd, packs: (l.packs ?? []).length,
    rulesVersion: l.rulesVersion ?? null, briefHash: l.briefHash
      ?? null }));
}
say(`\nchat calls ${readUsage(dir).filter((x: any) => x.step ===
  "intake-chat").length}, total USD ${spent().toFixed(3)} (cap 0.60)`);
await w.kit.close();
process.exit(0);
