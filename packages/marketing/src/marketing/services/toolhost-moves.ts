// A move on a stored document, applied through the status machine:
// the facts it needs are read in the transaction, and the document is
// replaced there. Nothing here decides who may move it: the engine does.
import type {
  MarketingAgentId, MarketingEnvelope, MarketingStoredDocument,
} from "@payroll/contract";
import {
  marketingApplyMove, marketingCarriesArabic, marketingCatalogueEntry,
  marketingIsMajor, marketingReviewersNotAsked,
  type MarketingMove, type MarketingMoveFacts,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingAnswer, type MarketingPorts,
  type MarketingStoreOps,
} from "../ports";
import { marketingKeyedId } from "./common";
import { marketingReadView, type MarketingView } from "./orchestrator-facts";
import {
  MARKETING_ARABIC_EDITOR, marketingRequiredReviewers,
} from "./orchestrator-reviewers";
import { marketingHeldAlarm } from "./talks-held";
import { marketingFiling, type MarketingToolEnv } from "./toolhost-types";

type Doc = MarketingStoredDocument;
type Ports = Pick<MarketingPorts, "clock" | "audit">;

/** The facts a move on this document is judged by. */
export function marketingMoveFacts(env: MarketingToolEnv, v: MarketingView,
  d: Doc, major: boolean): MarketingMoveFacts {
  const e = marketingCatalogueEntry(d.envelope.artifact);
  const arabic = marketingCarriesArabic(JSON.stringify(d.body));
  return { today: v.today, major, newerSignedOff: false,
    carriesArabic: arabic, requiredReviewers: marketingRequiredReviewers(
      (e?.reviewers ?? []) as MarketingAgentId[], v.scope, arabic,
      marketingReviewersNotAsked(d.envelope.artifact, d.body)) };
}

/** Writes the audit entry of a move, once for each move. */
export async function marketingAuditMove(p: Ports, client: string,
  who: MarketingAgentId, parts: string[]):
  Promise<MarketingAnswer<object, "audit-failed">> {
  const now = await p.clock.now();
  if (!now.ok) return marketingRefuse("audit-failed", "no clock");
  const key = marketingKeyedId("move", client, ...parts);
  const r = await p.audit.append(client, { who: { kind: "agent",
    agent: who }, at: now.instant, kind: "move", refersTo: [key],
  idempotencyKey: key });
  return r.ok ? marketingOk() : marketingRefuse("audit-failed", r.message);
}

/** Whether a strategy is major, decided once, when it is made: it is
 * stored with the document. Any other document has no such fact. */
export function marketingMajorOf(v: MarketingView, artifact: string):
  boolean | undefined {
  if (artifact !== "marketing-strategy") return undefined;
  const first = !v.docs.some((x) => x.envelope.artifact === artifact);
  // engine: missing. A change of positioning, of budget and the largest
  // account are not known to the host: they are taken as false.
  return marketingIsMajor({ firstStrategy: first,
    changesPositioning: false, budgetChange: 0, largestAccount: false,
    regulatedSector: v.regulated });
}

type Ref = { artifact: string; version: number };

type At = { artifact: string; period?: string | undefined;
  key?: string | undefined; jobNumber?: string | undefined };

/** Where a run is: its step, and the order of its task. */
export const marketingRunAt = (run: { step: At;
  task: { jobNumber?: string | undefined } }): At =>
  ({ ...run.step, jobNumber: run.task.jobNumber });

/** The stored document a reference names. A run of an order takes its
 * own order's or one of no order, never another's. Of the same version
 * held for more than one slot or period: the one its step is on, then
 * the one of its key and period, then the latest. */
export async function marketingFindDoc(ops: MarketingStoreOps,
  client: string, ref: Ref, at: At) {
  const l = await ops.list(client, "document", (d) =>
    d.envelope.artifact === ref.artifact
    && d.envelope.version === ref.version);
  if (!l.ok) return null;
  const ofOrder = (job: string | undefined) =>
    l.records.filter((r) => r.record.jobNumber === job);
  const own = ofOrder(at.jobNumber);
  const near = at.jobNumber === undefined ? l.records
    : own.length > 0 ? own : ofOrder(undefined);
  const slot = (r: (typeof near)[number]) =>
    r.record.key === at.key && r.record.period === at.period;
  return near.find((r) => (at.artifact === ref.artifact
    || at.key !== undefined) && slot(r))
    ?? [...near].sort((a, b) => (b.record.period ?? "")
      .localeCompare(a.record.period ?? ""))[0] ?? null;
}

// The host names the refusal of a sign-off the Arabic editor has not
// reviewed, ahead of the engine's own "reviews missing".
// What the editor made is its own reading: no review by it is asked.
function arabicUnreviewed(env: MarketingToolEnv, d: Doc): boolean {
  const row = marketingCatalogueEntry(d.envelope.artifact);
  return row !== undefined && row.producer !== MARKETING_ARABIC_EDITOR
    && (row.reviewers as readonly string[]).includes(MARKETING_ARABIC_EDITOR)
    && marketingCarriesArabic(JSON.stringify(d.body))
    && !d.envelope.reviews.some((r) => r.by === MARKETING_ARABIC_EDITOR);
}

/** Applies one move to a stored document, in a transaction. */
export async function marketingMoveStored(env: MarketingToolEnv,
  ref: { artifact: string; version: number }, move: MarketingMove,
  patch: Partial<MarketingEnvelope> = {},
  also?: (tx: MarketingStoreOps, before: Doc, after: MarketingEnvelope) =>
    Promise<ReturnType<typeof marketingRefuse<string>> | null>) {
  const { ports, run } = env;
  const done = await marketingFiling(env, async (tx: MarketingStoreOps) => {
    const view = await marketingReadView(ports, tx, run.client,
      run.task.period);
    if (!view.ok) return marketingRefuse("facts-unreadable", view.message);
    const got = await marketingFindDoc(tx, run.client, ref,
      marketingRunAt(run));
    if (!got) return marketingRefuse("no-such-document",
      "no such document");
    const d = got.record;
    if (move.kind === "sign-off" && arabicUnreviewed(env, d)) {
      return marketingRefuse("arabic-review-missing", "the Arabic "
        + "editor has not reviewed words that carry Arabic");
    }
    const facts = marketingMoveFacts(env, view.view, d,
      d.major ?? view.view.major);
    const moved = marketingApplyMove(d.envelope, move, facts);
    if (!moved.ok) return marketingRefuse("move-refused", moved.message);
    const next = { ...moved.envelope, ...patch };
    const w = await tx.replace(run.client, "document", { ...d,
      envelope: next }, got.version);
    if (!w.ok) return marketingRefuse("store-failed", w.message);
    const talk = also ? await also(tx, d, next) : null;
    if (talk) return talk;
    const a = await marketingAuditMove(ports, run.client, run.agent,
      [ref.artifact, String(ref.version), move.kind]);
    return a.ok ? marketingOk({ status: next.status }) : a;
  });
  // the verdict's words are kept for our team, outside what was undone
  if (!done.ok && done.code === "no-talk") {
    const now = await ports.clock.now();
    // the words whole, in as many rows as they need
    const parts = `${run.agent}: ${done.message}`.match(/[\s\S]{1,400}/g)!;
    for (const [n, part] of now.ok ? parts.entries() : []) {
      await marketingHeldAlarm(ports.store, run.client, `no-talk ${
        ref.artifact}@${ref.version} ${run.agent} ${n + 1}`,
      "a verdict found no talk", part, (now as { instant: string }).instant);
    }
  }
  return done;
}
