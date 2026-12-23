import { describe, expect, it } from "vitest";
import { marketingPeriodFrom } from "@payroll/contract";
import { marketingNextPeriod } from "@payroll/engine/marketing";
import { rig, uid } from "./services/kit";

// LEDGER 4uo, 4nr, 4no: the two social services are sold by the
// month; the notice names the next month, not the next day count;
// every other service keeps its day count; a renewal is a new order.
async function paid() {
  const r = await rig();
  await r.billing.approvePlan({ session: r.owner, client: r.client,
    id: uid(1), period: "2026-12-01-31d", cardRef: await r.card(),
    documents: [{ artifact: "budget-allocation", version: 1 }],
    standingReleases: [] });
  return { r };
}
const period = (start: string, days: number) =>
  marketingPeriodFrom(start, days)!;
const order = (client: string, service: string, p: ReturnType<
  typeof period>, id: string) => ({
  id, client, period: p, tier: "standard", service,
  lines: [{ kind: "service", description: "Plan", quantity: 1,
    unitFils: 100_000, netFils: 100_000 }],
  netFils: 100_000, grossFils: 100_000, creditFils: 0,
  state: "paid", notices: [], createdAt: "2026-12-07T09:00:00.000Z" });

async function notice(service: string, p: ReturnType<typeof period>,
  day: string) {
  const { r } = await paid();
  const put = await r.host.ports.store.create(r.client, "signup-order",
    order(r.client, service, p, `${r.client}-${p.start}-${p.days}d`) as never);
  expect(put.ok ? "" : put.message).toBe("");
  r.host.test.clock.set(`${day}T09:00:00.000Z`);
  const key = `${p.start}-${p.days}d`;
  const sent = await r.billing.renewal({ client: r.client, period: key,
    daysBefore: 5 });
  const n: any = await r.host.ports.notify.list(r.client,
    { kind: "user", userId: "u-owner-1", role: "client-owner" });
  const refs = n.items.filter((x: any) => x.kind === "to-approve")
    .flatMap((x: any) => x.refersTo as string[]);
  return { sent, refs, r, key };
}

describe("the renewal notice of a monthly service (4uo)", () => {
  it("names the next month, not the next day count", async () => {
    const p = period("2026-12-20", 31);
    const n = await notice("organic-social", p, "2027-01-16");
    expect(n.sent).toMatchObject({ ok: true, sent: true });
    expect(n.refs).toContain("renewal-2027-01-20-31d");
    // the day count would have named the same 31 days again, then
    // drifted: a month from 20 Feb runs 28 days, not 31
    const feb = period("2027-01-20", 31);
    const m = await notice("paid-social", feb, "2027-02-16");
    expect(m.refs).toContain("renewal-2027-02-20-28d");
  });
  it("is not sent before the stated days, and only once", async () => {
    const p = period("2026-12-20", 31);
    const early = await notice("paid-social", p, "2026-12-30");
    expect(early.sent).toMatchObject({ ok: true, sent: false });
    expect(early.refs).toEqual([]);
    early.r.host.test.clock.set("2027-01-16T09:00:00.000Z");
    const ask = () => early.r.billing.renewal({
      client: early.r.client, period: early.key, daysBefore: 5 });
    expect(await ask()).toMatchObject({ sent: true });
    expect(await ask()).toMatchObject({ sent: false });
  });
  it("charges nothing and gives nothing back (4no)", async () => {
    const p = period("2026-12-20", 31);
    const n = await notice("organic-social", p, "2027-01-16");
    expect(n.r.host.test.payments.effects()).toBe(1);
    const names = Object.keys(n.r.billing);
    expect(names.filter((x) => /refund|credit|reverse/i.test(x)))
      .toEqual([]);
  });
});

describe("other services keep their day count (4nr)", () => {
  it("names the day-count next period for a website", async () => {
    const p = period("2026-12-20", 31);
    const n = await notice("website", p, "2027-01-16");
    const next = marketingNextPeriod("2026-12-20-31d");
    expect(next.ok && n.refs).toContain(`renewal-${(next as any).period}`);
    expect(n.refs).toContain("renewal-2027-01-20-31d");
    const feb = await notice("search-optimisation",
      period("2027-01-20", 31), "2027-02-16");
    expect(feb.refs).toContain("renewal-2027-02-20-31d");
  });
  it("keeps the day count of a period with no order behind it",
    async () => {
      const { r } = await paid();
      r.host.test.clock.set("2026-12-27T09:00:00.000Z");
      const a = await r.billing.renewal({ client: r.client,
        period: "2026-12-01-31d", daysBefore: 5 });
      expect(a).toMatchObject({ ok: true, sent: true });
    });
});
