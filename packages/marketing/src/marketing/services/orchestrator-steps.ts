// The engine's list of open steps for a view, with the triggers that
// call for work. The reviewers asked are those in scope, and the Arabic
// editor only on a document that carries Arabic, so the engine is asked
// twice and each document takes the answer that suits it.
import type { MarketingStoredDocument } from "@payroll/contract";
import {
  marketingCarriesArabic, marketingCurrent,
  marketingNextSteps,
  marketingPlanSlots,
  marketingPlanTriggers,
  type MarketingBlocked,
  type MarketingNextFacts, type MarketingStep,
} from "@payroll/engine/marketing";
import {
  marketingRefuse, type MarketingAnswer, type MarketingStoreOps,
} from "../ports";
import type { MarketingView } from "./orchestrator-facts";
import { marketingAskedReviewers } from "./orchestrator-reviewers";


type Doc = MarketingStoredDocument;
/** What calls a document into being, as the engine reads it. */
export type MarketingTrigger = NonNullable<
  MarketingNextFacts["triggers"]>[number];

/** The released documents that are also the current of their kind: a
 * newer version that is not released, or a superseded one, calls for
 * no work. */
function released(v: MarketingView) {
  const current = marketingCurrent(v.have);
  const live = (d: Doc) => current.some((h) => h.artifact
    === d.envelope.artifact && h.version === d.envelope.version);
  return v.docs.filter((d) => d.envelope.status === "released" && live(d))
    .map((d) => ({ artifact: d.envelope.artifact,
      version: d.envelope.version, status: d.envelope.status,
      period: v.have.find((h) => h.artifact === d.envelope.artifact
        && h.version === d.envelope.version)?.period ?? v.period,
      body: d.body }));
}

/** The triggers: a released calendar's slots, a released plan's
 * campaigns, the events that call for a document, and the requests. A
 * slot's trigger carries what the calendar declares of its piece (a
 * video, Arabic, copy), which the engine adds to the client's own
 * conditions when it judges the start. */
export async function marketingTriggers(ops: MarketingStoreOps,
  v: MarketingView):
  Promise<MarketingTrigger[]> {
  const out: MarketingTrigger[] = marketingPlanTriggers(released(v));
  const ev = await ops.list(v.client, "callback-event");
  const through = await letThrough(ops, v.client);
  for (const e of ev.ok ? ev.records.map((r) => r.record) : []) {
    if (!through(e)) continue;
    if (e.kind === "deauthorisation" || e.kind === "data-deletion") {
      out.push({ artifact: "escalation", key: e.id, period: v.period,
        from: { event: e.kind } });
    }
  }
  const asked = await ops.list(v.client, "client-request");
  for (const r of asked.ok ? asked.records.map((x) => x.record) : []) {
    if (r.at.slice(0, 7) !== v.period) continue;
    out.push({ artifact: "work-request", key: r.id, period: v.period,
      from: { event: "client-request" } });
  }
  return out;
}

/** Whether the flagger has let an incoming event through: no flag
 * stands on it, and a comment or message has been classified. When the
 * flags or the classifications cannot be read, nothing gets through. */
async function letThrough(ops: MarketingStoreOps, client: string) {
  const [f, c] = await Promise.all([ops.list(client, "flag"),
    ops.list(client, "classification")]);
  if (!f.ok || !c.ok) return () => false;
  const flagged = new Set(f.records.filter((r) => r.record.subject.type
    === "incoming").map((r) => r.record.subject.id));
  const classified = new Set(c.records.filter((r) => r.record.status
    === "ok").map((r) => r.record.event));
  return (e: { id: string; kind: string }) => !flagged.has(e.id)
    && (!(e.kind === "comment" || e.kind === "message")
      || classified.has(e.id));
}

function carries(v: MarketingView, s: MarketingStep): boolean {
  const d = v.docs.find((x: Doc) => x.envelope.artifact === s.artifact
    && x.envelope.version === s.version);
  return d !== undefined
    && marketingCarriesArabic(JSON.stringify(d.body));
}

type Steps = MarketingAnswer<{ steps: MarketingStep[];
  blocked: MarketingBlocked[] }, "facts-unreadable">;

/** The open steps now, and what cannot move. */
export function marketingStepsOf(v: MarketingView,
  triggers: readonly MarketingTrigger[]): Steps {
  const facts = (withEditor: boolean) => ({ client: v.client,
    period: v.period, today: v.today, level: v.level,
    ...(v.hold === undefined ? {} : { hold: v.hold }), scope: v.scope,
    major: v.major, conditions: v.conditions, standing: v.standing,
    paidAdvertising: v.paidAdvertising,
    triggers: [...triggers], requiredReviewers:
      marketingAskedReviewers(v.scope, withEditor) });
  const plain = marketingNextSteps(v.have, facts(false));
  const full = marketingNextSteps(v.have, facts(true));
  if (!plain.ok || !full.ok) {
    return marketingRefuse("facts-unreadable", "the next steps are refused");
  }
  const pick = (s: MarketingStep, own: boolean) => s.kind === "start"
    || carries(v, s) === own;
  const steps = [...plain.steps.filter((s) => pick(s, false)),
    ...full.steps.filter((s) => s.kind !== "start" && pick(s, true))];
  const held = marketingPlanSlots(released(v)).blocked.map((b) => ({
    artifact: b.artifact, version: b.version, period: b.period, key: b.key,
    why: b.why }));
  return { ok: true, blocked: [...plain.blocked, ...held], steps };
}
