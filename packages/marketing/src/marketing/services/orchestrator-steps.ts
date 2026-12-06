// The engine's list of open steps for a view, with the triggers that
// call for work. The reviewers asked are those in scope, and the Arabic
// editor only on a document that carries Arabic, so the engine is asked
// twice and each document takes the answer that suits it.
import type { MarketingStoredDocument } from "@payroll/contract";
import {
  marketingNextSteps, marketingPlanTriggers, type MarketingBlocked,
  type MarketingNextFacts, type MarketingStep,
} from "@payroll/engine/marketing";
import {
  marketingRefuse, type MarketingAnswer, type MarketingStoreOps,
} from "../ports";
import type { MarketingView } from "./orchestrator-facts";
import { marketingAskedReviewers } from "./orchestrator-reviewers";

/** What may be asked of the orchestrator besides the Store. */
export type MarketingTriggerSources = {
  // contract: missing. A client's request has no collection: the
  // service that stores it (M2b) passes them here, each with its id and
  // the document it asks for (a work request when it names none).
  /** The client's requests of the period. */
  requests?: (client: string, period: string) =>
  Promise<readonly { id: string; artifact?: string }[]>;
};

type Doc = MarketingStoredDocument;
/** What calls a document into being, as the engine reads it. */
export type MarketingTrigger = NonNullable<
  MarketingNextFacts["triggers"]>[number];

function released(v: MarketingView) {
  return v.docs.filter((d) => d.envelope.status === "released")
    .map((d) => ({ artifact: d.envelope.artifact,
      version: d.envelope.version, status: d.envelope.status,
      period: v.have.find((h) => h.artifact === d.envelope.artifact
        && h.version === d.envelope.version)?.period ?? v.period,
      body: d.body }));
}

/** The triggers: a released calendar's slots, a released plan's
 * campaigns, the events that call for a document, and the requests. */
export async function marketingTriggers(ops: MarketingStoreOps,
  v: MarketingView, src: MarketingTriggerSources):
  Promise<MarketingTrigger[]> {
  const out: MarketingTrigger[] = marketingPlanTriggers(released(v));
  const ev = await ops.list(v.client, "callback-event");
  for (const e of ev.ok ? ev.records.map((r) => r.record) : []) {
    if (e.kind === "deauthorisation" || e.kind === "data-deletion") {
      out.push({ artifact: "escalation", key: e.id, period: v.period,
        from: { event: e.kind } });
    }
  }
  for (const r of await (src.requests?.(v.client, v.period) ?? [])) {
    out.push({ artifact: r.artifact ?? "work-request", key: r.id,
      period: v.period,
      from: { event: "client-request" } });
  }
  return out;
}

function carries(v: MarketingView, s: MarketingStep, arabic:
  (b: unknown) => boolean): boolean {
  const d = v.docs.find((x: Doc) => x.envelope.artifact === s.artifact
    && x.envelope.version === s.version);
  return d !== undefined && arabic(d.body);
}

type Steps = MarketingAnswer<{ steps: MarketingStep[];
  blocked: MarketingBlocked[] }, "facts-unreadable">;

/** The open steps now, and what cannot move. */
export function marketingStepsOf(v: MarketingView,
  triggers: readonly MarketingTrigger[],
  arabic: (b: unknown) => boolean): Steps {
  const facts = (withEditor: boolean) => ({ client: v.client,
    period: v.period, today: v.today, level: v.level,
    ...(v.hold === undefined ? {} : { hold: v.hold }), scope: v.scope,
    major: v.major, conditions: v.conditions, standing: v.standing,
    triggers: [...triggers], requiredReviewers:
      marketingAskedReviewers(v.scope, withEditor) });
  const plain = marketingNextSteps(v.have, facts(false));
  const full = marketingNextSteps(v.have, facts(true));
  if (!plain.ok || !full.ok) {
    return marketingRefuse("facts-unreadable", "the next steps are refused");
  }
  const pick = (s: MarketingStep, own: boolean) => s.kind === "start"
    || carries(v, s, arabic) === own;
  return { ok: true, blocked: plain.blocked,
    steps: [...plain.steps.filter((s) => pick(s, false)),
      ...full.steps.filter((s) => s.kind !== "start"
        && pick(s, true))] };
}
