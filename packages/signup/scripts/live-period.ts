// A live run of the period model (LEDGER 4nr, unit w-period-model): a
// client signs up, chooses a tier for a 45-day period, pays on the
// scripted provider, the payment gate opens for that period and no
// other day, and the plan is sized for the 45 days (no month anywhere).
// Real flow, real store (in memory), real gate, real sizing rule.
// Run: node --import tsx packages/signup/scripts/live-period.ts
import {
  marketingFixture, marketingPeriodAt, marketingSeedClient,
  marketingSizingFor,
} from "@payroll/marketing/marketing";
import { marketingPeriodKey } from "@payroll/contract";
import { handleCallback, maySpendOn, type PayEvent } from "../src";
import { PERIOD, signedUp, world } from "../tests/kit";

const out: string[] = [];
const say = (k: string, v: unknown) => {
  out.push(`${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`);
};
// A test price of one piece of each kind, in fils: the owner's real
// prices are not set here and nothing is worked out from cost.
const OWNER = { "short-video": 4528, image: 482, carousel: 1362,
  story: 327 } as const;
const pricing = async () => ({ ownerPriceFils: OWNER, rate: {
  aedPerUsd: "3.6725", date: "2026-12-01", source: "live-run" } });

async function main() {
  const w = world();
  const { store } = w.host.ports;
  const { client, order } = await signedUp(w);
  const key = marketingPeriodKey(order.period);
  say("1 signed up", { client, order: order.id });
  say("2 chosen period", { period: order.period, key,
    days: order.period.days });
  say("2 order lines", order.lines.map((l) =>
    `${l.kind} ${l.description} x${l.quantity}`));
  const before = await maySpendOn(w.book, store, client, PERIOD.start);
  say("3 gate before payment", before.ok ? before : before.code);
  const pay = await w.flow.pay(client, order.id,
    { success: "/ok", cancel: "/no" });
  if (!pay.ok) throw new Error(pay.message);
  const placed = (await w.book.order(client, order.id))!;
  const ev: PayEvent = { id: "evt-live-1", kind: "paid",
    session: placed.session!, client, period: placed.id,
    amount: placed.grossFils, currency: "AED" };
  const c = w.pay.call(ev);
  say("4 payment call-back", await handleCallback({ book: w.book,
    pay: w.pay.port, supplier: w.supplier, now: w.now }, c.body,
  c.signature));
  for (const day of [PERIOD.start, "2027-01-15", order.period.end,
    "2027-02-03", "2026-12-19"]) {
    const g = await maySpendOn(w.book, store, client, day);
    say(`5 gate on ${day}`, g.ok ? `open by ${g.by}` : g.code);
  }
  say("6 period of a day", await marketingPeriodAt(store, client,
    "2027-01-31"));
  // the plan's budget is entered for the same period, then sized
  await marketingSeedClient(w.host, { client });
  const seeded = marketingFixture("period-budget") as { period: string };
  const old = await store.get(client, "period-budget", seeded.period);
  if (old.ok) await store.remove(client, "period-budget", seeded.period,
    old.version);
  const made = await store.create(client, "period-budget", {
    ...(marketingFixture("period-budget") as object), client,
    period: key, budgets: { contentCreating: "4500.00",
      boostingAndOthers: "0.00" } } as never);
  if (!made.ok) throw new Error(made.message);
  const s45 = await marketingSizingFor(store, pricing, client, key);
  const s30 = await marketingSizingFor(store, pricing, client, key,
    { days: 30 });
  for (const [n, s] of [["45 days (the period)", s45],
    ["30 days asked, for comparison", s30]] as const) {
    if (!s || "unavailable" in s) { say(`7 sizing ${n}`, s); continue; }
    say(`7 sizing ${n}`, { days: s.days, askedPieces: s.askedPieces,
      asked: s.asked.perKind.map((k) => `${k.count} x ${k.kind}`),
      oneWeekOfIt: { days: s.perWeek.days, budget: s.perWeek.budget,
        pieces: s.perWeek.perKind.map((k) => `${k.count} x ${k.kind}`) } });
  }
  await reChoice();
  console.log(out.join("\n"));
}

// A re-choice that changes the sum while a payment page is open is
// refused; once that page has failed, the client may choose again.
async function reChoice() {
  const w = world();
  const { client, order } = await signedUp(w);
  await w.flow.pay(client, order.id, { success: "/ok", cancel: "/no" });
  const open = (await w.book.order(client, order.id))!;
  say("8 page open", { session: open.session, state: open.state });
  const r = await w.flow.choose(client, "lean", PERIOD);
  say("8 other tier while open", r.ok ? "ACCEPTED (wrong)"
    : `${r.code}: ${r.message}`);
  const kept = (await w.book.order(client, order.id))!;
  say("8 session kept", kept.session === open.session);
  const c = w.pay.call({ id: "evt-live-2", kind: "failed",
    session: open.session!, client, period: order.id,
    amount: open.grossFils, currency: "AED" });
  await handleCallback({ book: w.book, pay: w.pay.port,
    supplier: w.supplier, now: w.now }, c.body, c.signature);
  const again = await w.flow.choose(client, "lean", PERIOD);
  say("8 other tier after the page failed", again.ok
    ? `ok, gross ${again.order.grossFils}` : again.code);
}
main().catch((e) => { console.error(e); process.exit(1); });
