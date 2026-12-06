// A piece's ledger: may a step be attempted, and what a piece came to.
import {
  marketingJobCharged, type MarketingOperatorRelease,
} from "@payroll/contract";
import {
  marketingMayAttempt, marketingSettle,
  type MarketingAttemptMade,
} from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse } from "../ports";
import {
  MARKETING_METER_ACTOR, marketingAuditNow, marketingNow,
} from "./common";
import type {
  MarketingMeterAnswer, MarketingMeterPorts, MarketingSettingsReader,
} from "./meter-types";

/** A request to attempt one more paid call. */
export type MarketingAttemptInput = {
  client: string; piece: string; step: string; callEstimate: number;
  /** An operator's release, when one is offered. */
  release?: MarketingOperatorRelease;
};

/** What the engine allowed. */
export type MarketingAttemptAllowed = {
  attemptNumber: number; via?: object; beyondRules: string[];
};

/** Answers whether a step may be attempted; stores no job. */
export async function marketingMayStep(
  p: MarketingMeterPorts, settings: MarketingSettingsReader,
  i: MarketingAttemptInput,
): Promise<MarketingMeterAnswer<MarketingAttemptAllowed>> {
  const piece = await p.store.get(i.client, "piece", i.piece);
  if (!piece.ok) return marketingRefuse("not-owned", "not this client's");
  const jobs = await p.store.list(i.client, "media-job",
    (j) => j.piece === i.piece);
  const decisions = await p.store.list(i.client, "attempt-decision",
    (d) => d.piece === i.piece);
  if (!jobs.ok || !decisions.ok) {
    return marketingRefuse("store-failed", "the ledger cannot be read");
  }
  const history: MarketingAttemptMade[] = jobs.records.map(({ record: j }) => ({
    piece: j.piece, step: j.stepId, state: j.state,
    ...(marketingJobCharged(j.state) ? { cost: j.actualCost ?? 0 } : {}),
    ...(j.via ? { via: j.via } : {}),
  }));
  const release = i.release ?? piece.record.operatorRelease;
  const got = marketingMayAttempt({ piece: i.piece, step: i.step,
    declaredSteps: piece.record.steps, history,
    pieceEstimate: piece.record.estimate, callEstimate: i.callEstimate,
    settings: await settings(),
    ...(release ? { release } : {}),
    decisions: decisions.records.map((d) => d.record) });
  if (got.ok) {
    return marketingOk({ attemptNumber: got.attemptNumber,
      ...(got.via ? { via: got.via } : {}), beyondRules: got.beyondRules });
  }
  const a = await marketingAuditNow(p, i.client, MARKETING_METER_ACTOR,
    "move", [i.piece]);
  return a ?? marketingRefuse(got.code, got.message);
}

function ended(states: string[], state: string): boolean {
  if (state === "dropped") return true;
  const last = states[states.length - 1];
  return last === "accepted"
    && !states.some((s) => s === "queued" || s === "running");
}

/** Settles a piece against its price, once its last job is accepted
 * or it is dropped; the piece moves to settled. */
export async function marketingSettlePiece(
  p: MarketingMeterPorts, i: { client: string; piece: string },
): Promise<MarketingMeterAnswer<{ settlement: object;
  already: boolean }>> {
  const done = await p.store.get(i.client, "piece-settlement", i.piece);
  if (done.ok) return marketingOk({ settlement: done.record, already: true });
  const piece = await p.store.get(i.client, "piece", i.piece);
  if (!piece.ok) return marketingRefuse("not-owned", "not this client's");
  const jobs = await p.store.list(i.client, "media-job",
    (j) => j.piece === i.piece);
  const costs = await p.store.list(i.client, "cost-entry",
    (c) => c.piece === i.piece);
  if (!jobs.ok || !costs.ok) {
    return marketingRefuse("store-failed", "the ledger cannot be read");
  }
  const order = jobs.records.map((r) => r.record)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (!ended(order.map((j) => j.state), piece.record.state)) {
    return marketingRefuse("not-settleable", "the piece is not at its end");
  }
  const s = marketingSettle({ piece: i.piece, price: piece.record.price,
    estimate: piece.record.estimate,
    entries: costs.records.map((r) => r.record) });
  if (!s.ok) return marketingRefuse(s.code, s.message);
  return store(p, i.client, piece, s.settlement);
}

async function store(
  p: MarketingMeterPorts, client: string,
  piece: { record: { period: string; id: string }; version: number },
  settlement: object,
): Promise<MarketingMeterAnswer<{ settlement: object; already: boolean }>> {
  const now = await marketingNow(p);
  if (!now.ok) return now;
  const record = { ...settlement, client, period: piece.record.period,
    settledAt: now.instant };
  const r = await p.store.transaction(client, async (tx) => {
    const c = await tx.create(client, "piece-settlement", record);
    if (!c.ok) return c;
    const cur = await tx.get(client, "piece", piece.record.id);
    if (!cur.ok) return cur;
    return tx.replace(client, "piece",
      { ...cur.record, state: "settled" }, cur.version);
  });
  if (!r.ok) return marketingRefuse("store-failed", r.message);
  const a = await marketingAuditNow(p, client, MARKETING_METER_ACTOR,
    "move", [piece.record.id]);
  return a ?? marketingOk({ settlement: record, already: false });
}
