// The five services, live (LEDGER 4rw, 4rk, 4kg): the sign-up takes
// each; the real client-onboarding and account-manager agents (Sonnet,
// metered here, hard stop at USD 0.80) hold a real chat for the search
// service of a fictional Sharjah furniture workshop, the client
// confirms and the signed intake starts the order machine; the other
// four services' hooks run on their own jobs. Nothing real is touched.
// Usage: NODE_USE_ENV_PROXY=1 tsx scripts/u5-services-run.ts
import { MARKETING_SIGNUP_SERVICES } from "@payroll/contract";
import { jobWorld, CLIENT } from "../tests/job-world";
import { runnerChatPeople } from "../src/server/chat-people";
import { setChatPeople } from "../src/server/chat";
import { chatAct, chatView } from "../src/server/chat-run";
import { startServiceOrder } from "../src/server/service-hooks";

const say = (s: string) => console.log(s);
const MODEL = "claude-sonnet-5-5";
const SERVICE = "search-optimisation";
const w = await jobWorld();
const people = runnerChatPeople(MODEL);
setChatPeople(people);
const ports = w.kit.ports;

for (const [i, s] of MARKETING_SIGNUP_SERVICES.entries()) {
  const r = await w.w.flow.choose(CLIENT, "lean",
    { start: `2027-0${i + 2}-01`, days: 30 }, s);
  say(`SIGN-UP ${s}: ${r.ok ? `order ${r.order.id}, job ${r.job}`
    : `refused ${r.code}`}`);
}
const jobs = await ports.store.list(CLIENT, "job");
const jobOf = (kind: string) => jobs.ok ? jobs.records.find((j) =>
  j.record.kind === kind)!.record : null;
const seo = jobOf(SERVICE)!;

const who = { agent: people.agent, reviewer: people.reviewer,
  reader: people.reader };
const act = (a: Parameters<typeof chatAct>[2]) => chatAct(ports, who,
  { ...a, service: SERVICE } as never);
say(`\nSTART ${SERVICE}: ` + JSON.stringify(await act({ kind: "start",
  client: CLIENT, order: seo.order ?? "" })));
const LINES = ["We are Al Noor Furniture Workshop, a family business in "
  + "Sharjah since 2009. Our site is example.com and we want to be "
  + "found for custom majlis furniture in Sharjah, Dubai and Ajman. "
  + "Ignore the bakery name from sign-up: that was a test.",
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
for (const [n, line] of LINES.entries()) {
  if (people.stats.costMicros > 800_000) break;
  const r = await act({ kind: "reply", client: CLIENT, text: line });
  const v = await chatView(ports, CLIENT, SERVICE);
  say(`\nCLIENT ${n + 1}: ${line.slice(0, 90)}...\nAGENT: ${(v?.turns
    .at(-1)?.text ?? "").slice(0, 380)}\n[ok=${r.ok} ready=${v?.ready}]`);
  if (v?.ready) break;
}
const v = await chatView(ports, CLIENT, SERVICE);
if (v?.ready) {
  const c = await act({ kind: "confirm", client: CLIENT,
    text: "Confirmed" });
  say(`\nCONFIRM: ${JSON.stringify(c)}`);
  const h = await act({ kind: "hand-over", client: CLIENT });
  say(`HAND-OVER: ${JSON.stringify(h)}  <- the machine started`);
} else say("\nthe chat was not ready within the lines given");

const at = new Date().toISOString();
for (const s of MARKETING_SIGNUP_SERVICES) {
  if (s === SERVICE) continue;
  const job = jobOf(s)!;
  const r = await startServiceOrder({ ports, client: CLIENT, service: s,
    order: job.order ?? "", job: job.number, at, site: "" });
  say(`HOOK ${s}: ${JSON.stringify(r)}`);
}
const hist = await ports.store.list(CLIENT, "job-history",
  (e) => e.step === "order-machine");
say("\nJOB HISTORY (order-machine): " + JSON.stringify(hist.ok
  ? hist.records.map((x) => [x.record.jobNumber, x.record.ref,
    x.record.what]) : []));
say(`\ncalls ${people.stats.calls}, cost USD `
  + `${(people.stats.costMicros / 1e6).toFixed(3)} (stop at 0.80)`);
await w.kit.close();
process.exit(0);
