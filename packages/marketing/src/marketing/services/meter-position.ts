// The month's position for a client, and the advice on what each
// provider's balance must hold. Both are read-only advice.
import {
  marketingFundingNeed, marketingPeriodPosition, marketingPieceClass,
  marketingSumMoney,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingRefusal,
} from "../ports";
import {
  MARKETING_METER_ACTOR, marketingAuditNow, marketingDoor,
  marketingKeyedId, marketingNow, marketingTellOperator,
} from "./common";
import { marketingPaidOrders } from "./paid-order";
import { MarketingFundingIn, MarketingPositionIn } from "./input";
import type {
  MarketingMeterAnswer, MarketingMeterCode, MarketingMeterPorts,
  MarketingSettingsReader,
} from "./meter-types";

const aed = (fils: number) =>
  `${Math.floor(fils / 100)}.${String(fils % 100).padStart(2, "0")}`;

/** The month's position, in dirhams to the fil. */
export type MarketingPosition = {
  period: string; charged: string; spent: string; reserved: string;
  owed: string; left: string; costToDate: string;
};

/** Budget charged (nothing is given back), spent, reserved, owed to the client
 * for dropped pieces, and left, for a month. */
export async function marketingPositionOf(
  p: MarketingMeterPorts, input: unknown,
): Promise<MarketingMeterAnswer<{ position: MarketingPosition }>> {
  const d = marketingDoor(MarketingPositionIn, input);
  if (!d.ok) return d;
  const { client: c, period } = d.value;
  const { store } = p;
  const mine = <T extends { period: string }>(r: T) => r.period === period;
  // the async read is last: a store that throws at once must not leave
  // it rejecting with no one waiting
  const [tops, charges, pieces, sets, jobs, costs, orders] =
    await Promise.all([store.list(c, "top-up", mine),
      store.list(c, "charge"), store.list(c, "piece", mine),
      store.list(c, "piece-settlement", mine), store.list(c, "media-job"),
      store.list(c, "cost-entry", mine),
      marketingPaidOrders(store, c, { period })]);
  if (orders === null || !tops.ok || !charges.ok || !pieces.ok || !sets.ok
    || !jobs.ok || !costs.ok) {
    return marketingRefuse("store-failed", "cannot read");
  }
  const paid = new Set(tops.records.flatMap((r) => r.record.charge ?? []));
  const accepted = new Set(jobs.records.map((r) => r.record)
    .filter((j) => j.state === "accepted").map((j) => j.piece));
  const settled = new Set(sets.records.map((r) => r.record.piece));
  const view = marketingPeriodPosition({
    charges: [...orders.map((o) => ({ amount: aed(o.grossFils),
      state: "succeeded" as const })), ...charges.records.map((r) => r.record)
      .filter((x) => paid.has(x.id)).map((x) => ({ amount: x.amount,
        state: x.state }))],
    ...classify(pieces.records.map((r) => r.record), settled, accepted) });
  if (!view.ok) return marketingRefuse("bad-amount", view.message);
  const cost = marketingSumMoney(costs.records.map((r) => r.record.costAed));
  return marketingOk({ position: { period, charged: view.charged,
    spent: view.spent, reserved: view.reserved, owed: view.owed,
    left: view.left, costToDate: cost.ok ? cost.sum : "0.00" } });
}

type P = { id: string; state: string; price: string };
function classify(pieces: P[], settled: Set<string>, accepted: Set<string>) {
  const out = { delivered: [] as string[], open: [] as string[],
    dropped: [] as string[] };
  for (const x of pieces) {
    const k = marketingPieceClass({ state: x.state,
      settled: settled.has(x.id), accepted: accepted.has(x.id) });
    if (k !== "none") out[k].push(x.price);
  }
  return out;
}

/** A provider's balance, as the operator entered it. */
export type MarketingBalance = { provider: string; balance: number };

/** Works out what balances must hold; keeps it as advice and puts it
 * in the operator's inbox. It buys nothing. */
export async function marketingAdviseFunding(
  p: MarketingMeterPorts, settings: MarketingSettingsReader,
  input: unknown,
): Promise<MarketingMeterAnswer<{ providers: object[] }>> {
  const d = marketingDoor(MarketingFundingIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const { store } = p;
  const res = await store.list(i.client, "piece-reservation",
    (r) => r.period === i.period);
  const pcs = await store.list(i.client, "piece",
    (r) => r.period === i.period && !["settled", "dropped"]
      .includes(r.state));
  if (!res.ok || !pcs.ok) {
    return marketingRefuse("store-failed", "cannot read");
  }
  const held = new Set(res.records.map((r) => r.record.piece));
  const pieces = pcs.records.map((r) => r.record)
    .filter((x) => held.has(x.id));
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
  await marketingTellOperator(p, i.client, ["funding-advice", i.period]);
  return marketingAuditNow(p, i.client, MARKETING_METER_ACTOR, "move",
    [marketingKeyedId(i.client, "funding", i.period)]);
}
