// The month's position for a client, and the advice on what each
// provider's balance must hold. Both are read-only advice.
import {
  marketingFilsToMoney, marketingFundingNeed, marketingMoneyToFils,
  marketingSignedMoney,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingRefusal,
} from "../ports";
import {
  MARKETING_METER_ACTOR, marketingAuditNow, marketingKeyedId,
  marketingNow,
} from "./common";
import type {
  MarketingMeterAnswer, MarketingMeterCode, MarketingMeterPorts,
  MarketingSettingsReader,
} from "./meter-types";

/** The month's position, in dirhams to the fil. */
export type MarketingPosition = {
  period: string; charged: string; spent: string; reserved: string;
  left: string; costToDate: string;
};

const sum = (xs: string[]) =>
  xs.reduce((a, m) => a + (marketingMoneyToFils(m) ?? 0), 0);

/** Budget charged, spent so far, reserved and left, for a month. */
export async function marketingPositionOf(
  p: MarketingMeterPorts, i: { client: string; period: string },
): Promise<MarketingMeterAnswer<{ position: MarketingPosition }>> {
  const { store } = p, c = i.client;
  const mine = <T extends { period: string }>(r: T) => r.period === i.period;
  const [plans, tops, charges, pieces, sets, costs] = await Promise.all([
    store.list(c, "plan-approval", mine), store.list(c, "top-up", mine),
    store.list(c, "charge"), store.list(c, "piece", mine),
    store.list(c, "piece-settlement", mine),
    store.list(c, "cost-entry", mine)]);
  if (!plans.ok || !tops.ok || !charges.ok || !pieces.ok || !sets.ok
    || !costs.ok) return marketingRefuse("store-failed", "cannot read");
  const paid = new Set([...plans.records.map((r) => r.record.charge),
    ...tops.records.flatMap((r) => r.record.charge ?? [])]);
  const charged = sum(charges.records.map((r) => r.record)
    .filter((x) => paid.has(x.id) && x.state === "succeeded")
    .map((x) => x.amount));
  const spent = sum(sets.records.map((r) => r.record.price));
  const settled = new Set(sets.records.map((r) => r.record.piece));
  const open = pieces.records.map((r) => r.record).filter((x) =>
    !settled.has(x.id) && ["reserved", "in-production", "ready",
      "approved", "scheduled", "published"].includes(x.state));
  const reserved = sum(open.map((x) => x.price));
  const cost = sum(costs.records.map((r) => r.record.costAed));
  return marketingOk({ position: { period: i.period,
    charged: marketingFilsToMoney(charged) ?? "0.00",
    spent: marketingFilsToMoney(spent) ?? "0.00",
    reserved: marketingFilsToMoney(reserved) ?? "0.00",
    left: marketingSignedMoney(charged - spent - reserved) ?? "0.00",
    costToDate: marketingFilsToMoney(cost) ?? "0.00" } });
}

/** A provider's balance, as the operator entered it. */
export type MarketingBalance = { provider: string; balance: number };

/** Works out what balances must hold; keeps it as advice and puts it
 * in the operator's inbox. It buys nothing. */
export async function marketingAdviseFunding(
  p: MarketingMeterPorts, settings: MarketingSettingsReader,
  i: { client: string; period: string; balances: MarketingBalance[] },
): Promise<MarketingMeterAnswer<{ providers: object[] }>> {
  const { store } = p;
  const res = await store.list(i.client, "piece-reservation",
    (r) => r.period === i.period);
  const pcs = await store.list(i.client, "piece",
    (r) => r.period === i.period && !["settled", "dropped"]
      .includes(r.state));
  if (!res.ok || !pcs.ok) return marketingRefuse("store-failed", "cannot read");
  const held = new Set(res.records.map((r) => r.record.piece));
  const pieces = pcs.records.map((r) => r.record).filter((x) => held.has(x.id));
  const s = await settings();
  const need = marketingFundingNeed({ pieces, balances: i.balances,
    settings: { attemptsPerStep: s.attemptsPerStep,
      pieceCeilingFactor: s.pieceCeilingFactor } });
  if (!need.ok) return marketingRefuse("bad-amount", need.message);
  if (need.providers.length === 0) return marketingOk({ providers: [] });
  const kept = await keep(p, i, need.providers);
  return kept ?? marketingOk({ providers: need.providers });
}

type Row = { provider: string; estimated: number;
  secondAttemptRoom: number; mustHold: number };

async function keep(p: MarketingMeterPorts,
  i: { client: string; period: string }, rows: Row[],
): Promise<MarketingRefusal<MarketingMeterCode> | null> {
  const now = await marketingNow(p);
  if (!now.ok) return marketingRefuse("no-clock", now.message);
  const record = { label: "advice", period: i.period, asOf: now.instant,
    providers: rows.map((r) => ({ provider: r.provider,
      estimated: r.estimated, secondAttemptRoom: r.secondAttemptRoom,
      mustHold: r.mustHold })) };
  const old = await p.store.get(i.client, "provider-funding", i.period);
  const w = old.ok
    ? await p.store.replace(i.client, "provider-funding", record, old.version)
    : await p.store.create(i.client, "provider-funding", record);
  if (!w.ok) return marketingRefuse("store-failed", w.message);
  const n = await p.notify.put(i.client, { to: { kind: "operator" },
    kind: "funding-advice", refersTo: [i.period] });
  if (!n.ok) return marketingRefuse("store-failed", n.message);
  return marketingAuditNow(p, i.client, MARKETING_METER_ACTOR, "move",
    [marketingKeyedId(i.client, "funding", i.period)]);
}
