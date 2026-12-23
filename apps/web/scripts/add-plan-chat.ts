// Adds to a demo run folder an open order (the standard tier, paid by
// choice not yet), the job it opened, a plan with three tiers and a
// website chat with turns, so the screens are judged full, not empty.
// Usage: MARKETING_RUN_FOLDER=<folder> tsx scripts/add-plan-chat.ts
import { marketingPeriodFrom, marketingPeriodOrderId } from "@payroll/contract";
import { marketingIntakeChat } from "@payroll/marketing/marketing";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { kit as hostKit } from "../src/server/host";
import { uaeDayAt } from "../src/lib/uae-day";
import { world } from "../src/server/signup-world";
import { CLIENT } from "../../../packages/pilot/tests/kit";

const TALK = [
  "Tell me about the bakery: what do you sell, and to whom?",
  "Sourdough, pastries and cakes to order, mostly to families in "
    + "Jumeirah and Al Barsha.",
  "Good. Which three things must the website do first?",
  "Take cake orders, show the menu, and say where we are.",
  "Do you have photos of the cakes and a logo I may use?",
];

async function main() {
  process.env["MARKETING_SIGNUP_DEMO_TIERS"] = "1";
  const kit = await hostKit();
  const s = kit.ports.store;
  const at = new Date().toISOString();
  await s.create("operator-own", "client-number", { client: "operator-own",
    n: 12, owner: CLIENT, at });
  await s.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: at });
  await s.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Kestrel Bakery", email: "owner@kestrel.example",
    mobile: "+971500000000", createdAt: at });
  const fx = loadFixture("agency-recommendation") as
    { envelope: object; body: object };
  const d = await s.create(CLIENT, "document", { client: CLIENT,
    envelope: { ...fx.envelope, client: CLIENT, version: 1,
      artifact: "agency-recommendation", status: "signed-off" },
    body: fx.body } as never);
  // the demo run may hold the recommendation already: keep its one
  if (!d.ok && d.code !== "exists") {
    throw new Error(`recommendation: ${d.message}`);
  }
  const w = await world(kit);
  const start = uaeDayAt(); // the order gate counts days in the UAE
  const c = await w.flow.choose(CLIENT, "standard", { start, days: 45 },
    "website");
  if (!c.ok) throw new Error(c.message);
  const orderId = marketingPeriodOrderId(CLIENT,
    marketingPeriodFrom(start, 45)!);
  console.log("order", orderId, "job", c.job);
  let n = 0;
  const chat = marketingIntakeChat({ ports: kit.ports,
    agent: async () => ({ say: TALK[Math.min(++n * 2 - 2, 4)]! }),
    reviewer: async () => ({ enough: false, gaps: ["photos"] }) });
  const st = await chat.start({ client: CLIENT, order: orderId,
    service: "website" });
  if (!st.ok) throw new Error(st.message);
  for (const t of [TALK[1]!, TALK[3]!]) {
    const r = await chat.reply(CLIENT, t);
    if (!r.ok) throw new Error(r.message);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
