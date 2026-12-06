// Records what one paid call actually cost, once, in dirhams.
import {
  marketingRateScaled, marketingUsdToFils, marketingFilsToMoney,
} from "@payroll/engine/marketing";
import {
  Id, MarketingCostEntry, MarketingCostSource, MarketingUsdMicros,
} from "@payroll/contract";
import { marketingOk, marketingRefuse } from "../ports";
import {
  MARKETING_METER_ACTOR, marketingAuditNow, marketingKeyedId,
  marketingNow,
} from "./common";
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

type Found = { piece: string | undefined; period: string | null };

async function owner(p: MarketingMeterPorts, i: MarketingCostInput):
  Promise<MarketingMeterAnswer<Found>> {
  const { store } = p;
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
  if (piece === undefined) return marketingOk({ piece, period: null });
  const pc = await store.get(i.client, "piece", piece);
  if (!pc.ok) return marketingRefuse("not-owned", "not this client's piece");
  return marketingOk({ piece, period: pc.record.period });
}

function check(i: MarketingCostInput): MarketingMeterAnswer<object> {
  const type = MarketingCostSource.safeParse(i.source?.type);
  const micros = MarketingUsdMicros.safeParse(i.cost);
  if (!type.success || !micros.success || typeof i.provider !== "string"
    || i.provider.length < 1 || i.provider.length > 60) {
    return marketingRefuse("bad-input", "source, provider or cost");
  }
  if (!Id.safeParse(i.source.id).success) {
    return marketingRefuse("bad-source", "a source names its own id");
  }
  return marketingOk();
}

/** Stores one cost entry for a source; the same source stores once. */
export async function marketingRecordCost(
  p: MarketingMeterPorts, i: MarketingCostInput,
): Promise<MarketingMeterAnswer<{ entry: MarketingCostEntry;
  already: boolean }>> {
  const bad = check(i);
  if (!bad.ok) return bad;
  const id = marketingKeyedId(i.client, i.source.type, i.source.id);
  const old = await p.store.get(i.client, "cost-entry", id);
  if (old.ok) return marketingOk({ entry: old.record, already: true });
  const found = await owner(p, i);
  if (!found.ok) return found;
  const entry = await build(p, i, id, found);
  if (!entry.ok) return entry;
  const made = await p.store.create(i.client, "cost-entry", entry.value);
  if (!made.ok) {
    return made.code === "exists"
      ? marketingOk({ entry: entry.value, already: true })
      : marketingRefuse("store-failed", made.message);
  }
  const a = await marketingAuditNow(p, i.client,
    MARKETING_METER_ACTOR, "move", [id]);
  return a ?? marketingOk({ entry: entry.value, already: false });
}

async function build(
  p: MarketingMeterPorts, i: MarketingCostInput, id: string, f: Found,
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
