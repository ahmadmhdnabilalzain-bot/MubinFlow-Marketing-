// A piece's ledger: may a step be attempted, and what a piece came to.
import { marketingJobCharged } from "@payroll/contract";
import {
  marketingMayAttempt, marketingReadyToSettle, marketingSettle,
  type MarketingAttemptMade,
} from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse } from "../ports";
import {
  MARKETING_METER_ACTOR, marketingAuditNow, marketingDoor, marketingNow,
  marketingTellOperator,
} from "./common";
import { MarketingAttemptIn, MarketingSettleIn } from "./input";
import type {
  MarketingMeterAnswer, MarketingMeterPorts, MarketingSettingsReader,
} from "./meter-types";

/** A request to attempt one more paid call. */
export type MarketingAttemptInput = {
  client: string; piece: string; step: string; callEstimate: number;
  /** The id of the operator's release, if one is being relied on. It
   * counts only if it is the one stored on the piece. */
  releaseId?: string;
};

/** What the engine allowed. */
export type MarketingAttemptAllowed = {
  attemptNumber: number; via?: object; beyondRules: string[];
};

/** Answers whether a step may be attempted; stores no job. The release
 * and the decisions are read from the Store, never taken on a caller's
 * word. */
export async function marketingMayStep(
  p: MarketingMeterPorts, settings: MarketingSettingsReader,
  input: unknown,
): Promise<MarketingMeterAnswer<MarketingAttemptAllowed>> {
  const d = marketingDoor(MarketingAttemptIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const piece = await p.store.get(i.client, "piece", i.piece);
  if (!piece.ok) return marketingRefuse("not-owned", "not this client's");
  const jobs = await p.store.list(i.client, "media-job",
    (j) => j.piece === i.piece);
  const decisions = await p.store.list(i.client, "attempt-decision",
    (x) => x.piece === i.piece);
  if (!jobs.ok || !decisions.ok) {
    return marketingRefuse("store-failed", "the ledger cannot be read");
  }
  const history: MarketingAttemptMade[] = jobs.records.map(
    ({ record: j }) => ({ piece: j.piece, step: j.stepId, state: j.state,
      ...(marketingJobCharged(j.state) ? { cost: j.actualCost ?? 0 } : {}),
      ...(j.via ? { via: j.via } : {}) }));
  // contract: missing. A release cannot be withdrawn: no such field.
  const stored = piece.record.operatorRelease;
  const release = stored && (i.releaseId === undefined
    || i.releaseId === stored.release) ? stored : undefined;
  const got = marketingMayAttempt({ piece: i.piece, step: i.step,
    declaredSteps: piece.record.steps, history,
    pieceEstimate: piece.record.estimate, callEstimate: i.callEstimate,
    settings: await settings(), ...(release ? { release } : {}),
    decisions: decisions.records.map((x) => x.record) });
  if (got.ok) {
    return marketingOk({ attemptNumber: got.attemptNumber,
      ...(got.via ? { via: got.via } : {}), beyondRules: got.beyondRules });
  }
  const a = await marketingAuditNow(p, i.client, MARKETING_METER_ACTOR,
    "move", [i.piece]);
  return a ?? marketingRefuse(got.code, got.message);
}

async function sums(p: MarketingMeterPorts, client: string, piece: string) {
  const s = await p.store.get(client, "piece", piece);
  const jobs = await p.store.list(client, "media-job",
    (j) => j.piece === piece);
  const costs = await p.store.list(client, "cost-entry",
    (c) => c.piece === piece);
  if (!s.ok) return marketingRefuse("not-owned", "not this client's");
  if (!jobs.ok || !costs.ok) {
    return marketingRefuse("store-failed", "the ledger cannot be read");
  }
  const made = marketingSettle({ piece, price: s.record.price,
    estimate: s.record.estimate,
    entries: costs.records.map((r) => r.record) });
  if (!made.ok) return marketingRefuse(made.code, made.message);
  return marketingOk({ piece: s, jobs: jobs.records.map((r) => r.record),
    settlement: made.settlement });
}

/** Settles a piece whose last job is accepted, or that is dropped and
 * has no job running; the piece moves to settled. */
export async function marketingSettlePiece(
  p: MarketingMeterPorts, input: unknown,
): Promise<MarketingMeterAnswer<{ settlement: object;
  already: boolean }>> {
  const d = marketingDoor(MarketingSettleIn, input);
  if (!d.ok) return d;
  const { client, piece } = d.value;
  const done = await p.store.get(client, "piece-settlement", piece);
  if (done.ok) return marketingOk({ settlement: done.record, already: true });
  const s = await sums(p, client, piece);
  if (!s.ok) return s;
  const ready = marketingReadyToSettle({ state: s.piece.record.state,
    jobs: s.jobs });
  if (!ready.ok || !ready.ready) {
    return marketingRefuse("not-settleable",
      "the piece has a job running or is not at its end");
  }
  const k = await keep(p, client, s.piece, s.settlement);
  if (k.ok && s.piece.record.state === "dropped") {
    await marketingTellOperator(p, client, ["piece-dropped", piece]);
  }
  return k;
}

async function keep(
  p: MarketingMeterPorts, client: string,
  piece: { record: { period: string; id: string } }, settlement: object,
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

/** Makes a settled piece's settlement again from all its cost entries,
 * as a new version of the stored record. */
export async function marketingResettle(
  p: MarketingMeterPorts, client: string, piece: string,
): Promise<MarketingMeterAnswer<{ settlement: object }>> {
  const old = await p.store.get(client, "piece-settlement", piece);
  const s = await sums(p, client, piece);
  const now = await marketingNow(p);
  if (!old.ok || !s.ok || !now.ok) {
    return marketingRefuse("store-failed", "cannot settle again");
  }
  const record = { ...old.record, ...s.settlement, settledAt: now.instant };
  const w = await p.store.replace(client, "piece-settlement", record,
    old.version);
  return w.ok ? marketingOk({ settlement: record })
    : marketingRefuse("store-failed", w.message);
}
