// Records what one paid call actually cost, once, in dirhams.
import {
  marketingRateScaled, marketingUsdToFils, marketingFilsToMoney,
} from "@payroll/engine/marketing";
import {
  MarketingCostEntry, marketingDayPeriodKey,
} from "@payroll/contract";
import { marketingPeriodAt } from "./period-at";
import { marketingOk, marketingRefuse } from "../ports";
import {
  MARKETING_METER_ACTOR, marketingAuditNow, marketingDoor,
  marketingKeyedId, marketingNow, marketingTellOperator,
} from "./common";
import { MarketingCostIn } from "./input";
import { marketingStoreCostEntry } from "./meter-ledger";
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
  /** Where a run belongs, so its cost is summed by role and document. */
  task?: string; agent?: string; artifact?: string; version?: number;
  /** The order the cost belongs to and what it is for (LEDGER 4lt). */
  order?: string; kind?: string;
};

type In = ReturnType<typeof MarketingCostIn.parse>;
type Found = { piece: string | undefined; period: string | null };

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
    return marketingOk({ piece, period: null });
  }
  const pc = await store.get(i.client, "piece", piece);
  if (!pc.ok) return marketingRefuse("not-owned", "not this client's piece");
  return marketingOk({ piece, period: pc.record.period });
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
  if (old.ok) {
    const r = replay(old.record, entry.value);
    return r.ok ? (await complete(p, i.client, old.record)) ?? r : r;
  }
  const made = await marketingStoreCostEntry(p, i.client, found.piece,
    entry.value);
  if (!made.ok) return made;
  if (!made.stored) {
    const again = await p.store.get(i.client, "cost-entry", id);
    if (!again.ok) {
      return marketingRefuse("store-failed", "the entry could not be kept");
    }
    const r = replay(again.record, entry.value);
    if (!r.ok) return r;
    const done = await complete(p, i.client, again.record);
    return done ?? r;
  }
  const done = await complete(p, i.client, entry.value);
  return done ?? marketingOk({ entry: entry.value, already: false });
}

/** Writes what a stored cost is still missing: its audit entry, and for
 * a cost that came after settlement the operator's notice. Each carries
 * a key made from the entry, so a retry after a failed write adds what
 * is missing and nothing twice. */
async function complete(p: MarketingMeterPorts, client: string,
  e: MarketingCostEntry): Promise<MarketingMeterAnswer<never> | null> {
  const a = await marketingAuditNow(p, client, MARKETING_METER_ACTOR,
    "move", [e.id], marketingKeyedId("cost-audit", e.id));
  if (a) return a;
  if (!e.piece) return null;
  const st = await p.store.get(client, "piece-settlement", e.piece);
  if (!st.ok || st.record.settledAt !== e.recordedAt) return null;
  await marketingTellOperator(p, client, ["cost-after-settlement",
    e.piece, e.id], marketingKeyedId("cost-late", e.id));
  return null;
}

function replay(old: MarketingCostEntry, now: MarketingCostEntry):
  MarketingMeterAnswer<{ entry: MarketingCostEntry; already: boolean }> {
  const same = old.cost === now.cost && old.provider === now.provider
    && old.piece === now.piece && old.order === now.order;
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
    id, client: i.client, period: f.period
      // what was paid is booked though the period cannot be read
      ?? await marketingPeriodAt(p.store, i.client, day.date)
        .catch(() => null)
      ?? marketingDayPeriodKey(day.date),
    ...(f.piece === undefined ? {} : { piece: f.piece }),
    ...(i.task === undefined ? {} : { task: i.task }),
    ...(i.agent === undefined ? {} : { agent: i.agent }),
    ...(i.artifact === undefined ? {} : { artifact: i.artifact }),
    ...(i.version === undefined ? {} : { version: i.version }),
    ...(i.order === undefined ? {} : { order: i.order }),
    ...(i.kind === undefined ? {} : { kind: i.kind }),
    provider: i.provider, source: { type: i.source.type, id: i.source.id },
    cost: i.cost, rate: r.rate, costAed: aed, recordedAt: now.instant });
  return parsed.success ? marketingOk({ value: parsed.data })
    : marketingRefuse("bad-cost", "the entry does not fit its schema");
}
