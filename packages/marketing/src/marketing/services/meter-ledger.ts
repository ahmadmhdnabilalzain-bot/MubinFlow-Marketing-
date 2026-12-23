// A piece's ledger: may a step be attempted, and what a piece came to.
import { marketingJobCharged } from "@payroll/contract";
import {
  marketingMayAttempt, marketingReadyToSettle, marketingSettle,
  type MarketingAttemptMade,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingStoreOps,
} from "../ports";
import {
  MARKETING_METER_ACTOR, marketingAuditNow, marketingDoor, marketingNow,
  marketingKeyedId, marketingTellOperator,
} from "./common";
import { z } from "zod";
import { marketingSizeCheck } from "./meter-size";
import {
  MarketingAttemptIn, MarketingSettleIn, MarketingStartIn,
} from "./input";
import type {
  MarketingMeterAnswer, MarketingMeterCode, MarketingMeterPorts,
  MarketingSettingsReader,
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

/** A step to start, as the door has parsed it. */
export type MarketingStartInput = z.infer<typeof MarketingStartIn>;

type Attempt = { client: string; piece: string; step: string;
  callEstimate: number; releaseId?: string | undefined;
  /** A studio render costs nothing and may run beside another render
   * of the piece: a render in flight does not hold it back. */
  render?: boolean };

const flying = (j: { state: string }) => j.state === "queued"
  || j.state === "running";

async function check(ops: MarketingStoreOps, settings: MarketingSettingsReader,
  i: Attempt): Promise<MarketingMeterAnswer<MarketingAttemptAllowed>> {
  const piece = await ops.get(i.client, "piece", i.piece);
  if (!piece.ok) return marketingRefuse("not-owned", "not this client's");
  const jobs = await ops.list(i.client, "media-job",
    (j) => j.piece === i.piece);
  const decisions = await ops.list(i.client, "attempt-decision",
    (x) => x.piece === i.piece);
  if (!jobs.ok || !decisions.ok) {
    return marketingRefuse("store-failed", "the ledger cannot be read");
  }
  // a render in flight still counts as an attempt of its step, but no
  // longer holds the piece back: it is read as an unpaid call
  const stateOf = (j: { step: string; state: string }) =>
    i.render && j.step === "render" && flying(j) ? "failed" : j.state;
  const history: MarketingAttemptMade[] = jobs.records.map(
    ({ record: j }) => ({ piece: j.piece, step: j.stepId,
      state: stateOf(j) as typeof j.state,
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
  if (!got.ok) return marketingRefuse(got.code, got.message);
  return marketingOk({ attemptNumber: got.attemptNumber,
    ...(got.via ? { via: got.via } : {}), beyondRules: got.beyondRules });
}

/** Answers whether a step may be attempted, for display; stores no job
 * and starts nothing. The release and the decisions are read from the
 * Store, never taken on a caller's word. */
export async function marketingMayStep(
  p: MarketingMeterPorts, settings: MarketingSettingsReader,
  input: unknown,
): Promise<MarketingMeterAnswer<MarketingAttemptAllowed>> {
  const d = marketingDoor(MarketingAttemptIn, input);
  if (!d.ok) return d;
  const r = await check(p.store, settings, d.value);
  if (r.ok) return r;
  const a = await marketingAuditNow(p, d.value.client,
    MARKETING_METER_ACTOR, "move", [d.value.piece]);
  return a ?? r;
}

/** Checks a step and writes its job inside a transaction the caller
 * holds, so a caller's own checks and the attempt count commit or fail
 * together. Nothing is audited here: the caller's transaction owns the
 * outcome. */
export async function marketingStartStepIn(ops: MarketingStoreOps,
  settings: MarketingSettingsReader, input: unknown):
  Promise<MarketingMeterAnswer<{ job: object; attemptNumber: number }>> {
  const d = marketingDoor(MarketingStartIn, input);
  if (!d.ok) return d;
  return startIn(ops, settings, d.value);
}

async function startIn(ops: MarketingStoreOps,
  settings: MarketingSettingsReader, i: MarketingStartInput):
  Promise<MarketingMeterAnswer<{ job: object; attemptNumber: number }>> {
  const ask = { client: i.client, piece: i.piece, step: i.step,
    callEstimate: i.job.estimate, releaseId: i.releaseId,
    render: i.job.step === "render" };
  const sized = await marketingSizeCheck(ops, i);
  if (!sized.ok) return sized;
  const r = await check(ops, settings, ask);
  if (!r.ok) return r;
  const job = { ...i.job, client: i.client, piece: i.piece,
    stepId: i.step, attempt: r.attemptNumber, state: "queued",
    ...(r.via ? { via: r.via } : {}),
    ...(r.beyondRules.length ? { beyondRules: r.beyondRules } : {}) };
  const w = await ops.create(i.client, "media-job", job);
  if (!w.ok) return marketingRefuse(refusalCode(w.code), w.message);
  return marketingOk({ job, attemptNumber: r.attemptNumber });
}

/** Checks a step and creates its job in one transaction, so that a
 * release or a decision is used up by the very write that uses it. */
export async function marketingStartStep(
  p: MarketingMeterPorts, settings: MarketingSettingsReader,
  input: unknown,
): Promise<MarketingMeterAnswer<{ job: object;
  attemptNumber: number }>> {
  const d = marketingDoor(MarketingStartIn, input);
  if (!d.ok) return d;
  const i = d.value;
  let made: { job: object; attemptNumber: number } | null = null;
  const tx = await p.store.transaction(i.client, async (ops) => {
    const r = await startIn(ops, settings, i);
    if (r.ok) made = { job: r.job, attemptNumber: r.attemptNumber };
    return r.ok ? marketingOk() : r;
  });
  if (tx.ok && made) return marketingOk(made);
  const a = await marketingAuditNow(p, i.client, MARKETING_METER_ACTOR,
    "move", [i.piece]);
  if (a) return a;
  return marketingRefuse(tx.ok ? "store-failed" : refusalCode(tx.code),
    tx.ok ? "no job was made" : tx.message);
}

const CODES = new Set(["batch", "undeclared-step", "third-attempt",
  "past-ceiling", "unpaid-calls", "bad-input", "foreign-entry",
  "bad-price", "too-large", "job-in-flight", "not-owned"]);
const refusalCode = (c: string): MarketingMeterCode =>
  (CODES.has(c) ? c : "store-failed") as MarketingMeterCode;

async function sums(ops: MarketingStoreOps, client: string, piece: string) {
  const s = await ops.get(client, "piece", piece);
  const jobs = await ops.list(client, "media-job",
    (j) => j.piece === piece);
  const costs = await ops.list(client, "cost-entry",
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
 * has no job running; the piece moves to settled. All of it is read and
 * written inside one transaction, so a cost that arrives at the same
 * moment is either in the settlement or settles it again. */
export async function marketingSettlePiece(
  p: MarketingMeterPorts, input: unknown,
): Promise<MarketingMeterAnswer<{ settlement: object;
  already: boolean }>> {
  const d = marketingDoor(MarketingSettleIn, input);
  if (!d.ok) return d;
  const { client, piece } = d.value;
  const now = await marketingNow(p);
  if (!now.ok) return now;
  let out: { settlement: object; already: boolean; dropped: boolean } | null
    = null;
  let why: MarketingMeterAnswer<object> | null = null;
  const tx = await p.store.transaction(client, async (ops) => {
    const done = await ops.get(client, "piece-settlement", piece);
    if (done.ok) {
      out = { settlement: done.record, already: true, dropped: false };
      return marketingOk();
    }
    const s = await sums(ops, client, piece);
    if (!s.ok) { why = s; return s; }
    const kinds = new Map(s.piece.record.steps.map((x) =>
      [x.id, x.kind as string]));
    const ready = marketingReadyToSettle({ state: s.piece.record.state,
      jobs: s.jobs.map((j) => ({ state: j.state, createdAt: j.createdAt,
        stepKind: kinds.get(j.stepId) })) });
    if (!ready.ok || !ready.ready) {
      why = marketingRefuse("not-settleable",
        "the piece has a job running or is not at its end");
      return why;
    }
    const record = { ...s.settlement, client,
      period: s.piece.record.period, settledAt: now.instant };
    const c = await ops.create(client, "piece-settlement", record);
    if (!c.ok) return c;
    const w = await ops.replace(client, "piece",
      { ...s.piece.record, state: "settled" }, s.piece.version);
    out = { settlement: record, already: false,
      dropped: s.piece.record.state === "dropped" };
    return w;
  });
  if (why) return why;
  if (!tx.ok || !out) {
    return marketingRefuse("store-failed", tx.ok ? "not settled"
      : tx.message);
  }
  const o = out as { settlement: object; already: boolean;
    dropped: boolean };
  // keyed, so a call after a failed write adds it and never twice
  const a = await marketingAuditNow(p, client, MARKETING_METER_ACTOR,
    "move", [piece], marketingKeyedId("settle-audit", client, piece));
  if (a) return a;
  if (o.dropped) {
    await marketingTellOperator(p, client, ["piece-dropped", piece]);
  }
  return marketingOk({ settlement: o.settlement, already: o.already });
}

/** Stores a cost, and, if its piece is settled at that moment, the
 * settlement made again from all its entries: one transaction, so that
 * either both are kept or neither. Whether the piece is settled is read
 * inside it. */
export async function marketingStoreCostEntry(
  p: MarketingMeterPorts, client: string, piece: string | undefined,
  entry: { id: string; recordedAt: string },
): Promise<MarketingMeterAnswer<{ stored: boolean; late: boolean }>> {
  let late = false;
  const r = await p.store.transaction(client, async (tx) => {
    const made = await tx.create(client, "cost-entry", entry);
    if (!made.ok) return made;
    if (piece === undefined) return made;
    const pc = await tx.get(client, "piece", piece);
    if (!pc.ok || pc.record.state !== "settled") return pc.ok ? made : pc;
    const old = await tx.get(client, "piece-settlement", piece);
    const s = await sums(tx, client, piece);
    if (!old.ok) return old;
    if (!s.ok) return s;
    late = true;
    return tx.replace(client, "piece-settlement", { ...old.record,
      ...s.settlement, settledAt: entry.recordedAt }, old.version);
  });
  if (r.ok) return marketingOk({ stored: true, late });
  return r.code === "exists" ? marketingOk({ stored: false, late: false })
    : marketingRefuse("store-failed", r.message);
}
