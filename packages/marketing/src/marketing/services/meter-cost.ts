// Records what one paid call actually cost, once, in dirhams.
import {
  marketingRateScaled, marketingUsdToFils, marketingFilsToMoney,
} from "@payroll/engine/marketing";
import { MarketingCostEntry } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "../ports";
import {
  MARKETING_METER_ACTOR, marketingAuditNow, marketingDoor,
  marketingKeyedId, marketingNow, marketingTellOperator,
} from "./common";
import { MarketingCostIn } from "./input";
import { marketingStoreLateCost } from "./meter-ledger";
import type {
  MarketingMeterAnswer, MarketingMeterPorts,
} from "./meter-types";

/** What a caller says about a cost. */
export type MarketingCostInput = {
  client: string;
  source: { type: string; id: string };
  provider: string;
  /** Millionths of a US dollar, as the provider charged. */
  cost: number;
  piece?: string;
};

type In = ReturnType<typeof MarketingCostIn.parse>;
type Found = { piece: string | undefined; period: string | null;
  settled: boolean };

async function owner(p: MarketingMeterPorts, i: In):
  Promise<MarketingMeterAnswer<Found>> {
  const { store } = p;
  const known = await store.get(i.client, "profile", i.client);
  if (!known.ok) return marketingRefuse("not-owned", "no such client");
  let piece = i.piece;
  if (i.source.type === "job") {
    const j = await store.get(i.client, "media-job", i.source.id);
    if (!j.ok) return marketingRefuse("not-owned", "not this client's job");
    if (piece !== undefined && j.record.piece !== piece) {
      return marketingRefuse("not-owned", "the job is for another piece");
    }
    piece = j.record.piece;
  }
  if (i.source.type === "run") {
    const r = await store.get(i.client, "agent-run", i.source.id);
    if (!r.ok) return marketingRefuse("not-owned", "not this client's run");
  }
  if (piece === undefined) {
    return marketingOk({ piece, period: null, settled: false });
  }
  const pc = await store.get(i.client, "piece", piece);
  if (!pc.ok) return marketingRefuse("not-owned", "not this client's piece");
  return marketingOk({ piece, period: pc.record.period,
    settled: pc.record.state === "settled" });
}

/** Stores one cost entry for a source; the same source stores once. */
export async function marketingRecordCost(
  p: MarketingMeterPorts, input: unknown,
): Promise<MarketingMeterAnswer<{ entry: MarketingCostEntry;
  already: boolean }>> {
  const d = marketingDoor(MarketingCostIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const found = await owner(p, i);
  if (!found.ok) return found;
  const id = marketingKeyedId(i.client, i.source.type, i.source.id);
  const entry = await build(p, i, id, found);
  if (!entry.ok) return entry;
  const old = await p.store.get(i.client, "cost-entry", id);
  if (old.ok) return replay(old.record, entry.value);
  const made = found.settled && found.piece
    ? await marketingStoreLateCost(p, i.client, found.piece, entry.value)
    : await plainCreate(p, i.client, entry.value);
  if (!made.ok) return made;
  if (!made.stored) {
    const again = await p.store.get(i.client, "cost-entry", id);
    return again.ok ? replay(again.record, entry.value)
      : marketingRefuse("store-failed", "the entry could not be kept");
  }
  const a = await marketingAuditNow(p, i.client, MARKETING_METER_ACTOR,
    "move", [id]);
  if (a) return a;
  if (found.settled && found.piece) {
    await marketingTellOperator(p, i.client, ["cost-after-settlement",
      found.piece, id]);
  }
  return marketingOk({ entry: entry.value, already: false });
}

async function plainCreate(p: MarketingMeterPorts, client: string,
  entry: object): Promise<MarketingMeterAnswer<{ stored: boolean }>> {
  const made = await p.store.create(client, "cost-entry", entry);
  if (made.ok) return marketingOk({ stored: true });
  return made.code === "exists" ? marketingOk({ stored: false })
    : marketingRefuse("store-failed", made.message);
}

function replay(old: MarketingCostEntry, now: MarketingCostEntry):
  MarketingMeterAnswer<{ entry: MarketingCostEntry; already: boolean }> {
  const same = old.cost === now.cost && old.provider === now.provider
    && old.piece === now.piece;
  return same ? marketingOk({ entry: old, already: true })
    : marketingRefuse("conflict", "that source was recorded otherwise");
}

async function build(
  p: MarketingMeterPorts, i: In, id: string, f: Found,
): Promise<MarketingMeterAnswer<{ value: MarketingCostEntry }>> {
  const day = await p.clock.localDate();
  const now = await marketingNow(p);
  if (!day.ok || !now.ok) return marketingRefuse("no-clock", "no clock");
  const r = await p.rates.rateOn(day.date);
  if (!r.ok) return marketingRefuse("no-rate", r.message);
  const scaled = marketingRateScaled(r.rate);
  const fils = scaled === null ? null
    : marketingUsdToFils(i.cost, scaled);
  const aed = fils === null ? null : marketingFilsToMoney(fils);
  if (aed === null) return marketingRefuse("bad-cost", "not money");
  const parsed = MarketingCostEntry.safeParse({
    id, client: i.client, period: f.period ?? day.date.slice(0, 7),
    ...(f.piece === undefined ? {} : { piece: f.piece }),
    provider: i.provider, source: { type: i.source.type, id: i.source.id },
    cost: i.cost, rate: r.rate, costAed: aed, recordedAt: now.instant });
  return parsed.success ? marketingOk({ value: parsed.data })
    : marketingRefuse("bad-cost", "the entry does not fit its schema");
}
