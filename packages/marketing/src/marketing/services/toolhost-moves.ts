// A move on a stored document, applied through the status machine:
// the facts it needs are read in the transaction, and the document is
// replaced there. Nothing here decides who may move it: the engine does.
import type {
  MarketingAgentId, MarketingEnvelope, MarketingStoredDocument,
} from "@payroll/contract";
import {
  marketingApplyMove, marketingCarriesArabic, marketingCatalogueEntry,
  marketingIsMajor,
  type MarketingMove, type MarketingMoveFacts,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingAnswer, type MarketingPorts,
  type MarketingStoreOps,
} from "../ports";
import { marketingKeyedId } from "./common";
import {
  marketingMajorId, marketingReadView, type MarketingView,
} from "./orchestrator-facts";
import {
  MARKETING_ARABIC_EDITOR, marketingRequiredReviewers,
} from "./orchestrator-reviewers";
import type { MarketingToolEnv } from "./toolhost-types";

type Doc = MarketingStoredDocument;
type Ports = Pick<MarketingPorts, "clock" | "audit">;

/** The facts a move on this document is judged by. */
export function marketingMoveFacts(env: MarketingToolEnv, v: MarketingView,
  d: Doc, major: boolean): MarketingMoveFacts {
  const e = marketingCatalogueEntry(d.envelope.artifact);
  const arabic = marketingCarriesArabic(JSON.stringify(d.body));
  return { today: v.today, major, newerSignedOff: false,
    requiredReviewers: marketingRequiredReviewers(
      (e?.reviewers ?? []) as MarketingAgentId[], v.scope, arabic) };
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

/** Decides and stores whether a strategy is major, with it. */
export async function marketingStoreMajor(env: MarketingToolEnv,
  v: MarketingView, d: Doc, at: string): Promise<boolean> {
  if (d.envelope.artifact !== "marketing-strategy") return v.major;
  const first = !v.docs.some((x) => x.envelope.artifact
    === "marketing-strategy");
  const major = marketingIsMajor({ firstStrategy: first,
    changesPositioning: false, budgetChange: 0, largestAccount: false,
    regulatedSector: v.regulated });
  await env.ports.audit.append(d.client, { who: { kind: "agent",
    agent: env.run.agent }, at, kind: "move",
  refersTo: [marketingMajorId(d.client, d.envelope.artifact,
    d.envelope.version, major)], idempotencyKey: marketingMajorId(
    d.client, d.envelope.artifact, d.envelope.version, major) });
  return major;
}

// engine: missing. Until the status machine takes the Arabic editor as
// a reviewer of any document that carries Arabic, the host refuses the
// sign-off of one the editor has not reviewed. (contract: missing: the
// envelope refuses a review by an agent its row does not list, so the
// editor's review cannot be stored for such a document yet.)
function arabicUnreviewed(env: MarketingToolEnv, d: Doc): boolean {
  return marketingCarriesArabic(JSON.stringify(d.body))
    && !d.envelope.reviews.some((r) => r.by === MARKETING_ARABIC_EDITOR);
}

/** Applies one move to a stored document, in a transaction. */
export async function marketingMoveStored(env: MarketingToolEnv,
  ref: { artifact: string; version: number }, move: MarketingMove,
  patch: Partial<MarketingEnvelope> = {}) {
  const { ports, run } = env;
  return ports.store.transaction(run.client, async (tx: MarketingStoreOps) => {
    const view = await marketingReadView(ports, tx, run.client,
      run.task.period);
    if (!view.ok) return marketingRefuse("facts-unreadable", view.message);
    const got = await tx.get(run.client, "document",
      `${ref.artifact}/${ref.version}`);
    if (!got.ok) return marketingRefuse("no-such-document",
      "no such document");
    const d = got.record;
    if (move.kind === "sign-off" && arabicUnreviewed(env, d)) {
      return marketingRefuse("arabic-review-missing", "the Arabic "
        + "editor has not reviewed words that carry Arabic");
    }
    const facts = marketingMoveFacts(env, view.view, d, view.view.major);
    const moved = marketingApplyMove(d.envelope, move, facts);
    if (!moved.ok) return marketingRefuse("move-refused", moved.message);
    const next = { ...moved.envelope, ...patch };
    const w = await tx.replace(run.client, "document", { client: d.client,
      envelope: next, body: d.body }, got.version);
    if (!w.ok) return marketingRefuse("store-failed", w.message);
    const a = await marketingAuditMove(ports, run.client, run.agent,
      [ref.artifact, String(ref.version), move.kind]);
    return a.ok ? marketingOk({ status: next.status }) : a;
  });
}
