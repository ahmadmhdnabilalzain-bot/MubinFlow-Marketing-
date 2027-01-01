// The engine's list of open steps for a view, with the triggers that
// call for work. The reviewers asked are those in scope; a version that
// carries Arabic is marked so, and the engine adds the Arabic editor.
import { marketingLiveBody } from "./slot-live";
import { marketingHaveOf } from "./orchestrator-facts";
import { marketingSameOrder } from "./order-of";
import { marketingKeptAll } from "./talks-read";
import {
  marketingPeriodHas, type MarketingStoredDocument,
} from "@payroll/contract";
import {
  marketingCurrent,
  marketingNextSteps,
  marketingPlanSlots,
  marketingPlanTriggers,
  marketingReviewersNotAsked,
  type MarketingBlocked,
  type MarketingNextFacts, type MarketingStep,
} from "@payroll/engine/marketing";
import {
  marketingRefuse, type MarketingAnswer, type MarketingStoreOps,
} from "../ports";
import type { MarketingView } from "./orchestrator-facts";
import { marketingGulfDay } from "./period-at";
import {
  marketingAskedReviewers, marketingOnboardingReviewers,
} from "./orchestrator-reviewers";
import {
  marketingAssessmentSold, marketingByDependency, marketingDropUnsoldSteps,
  marketingWaiveUnsold,
} from "./orchestrator-order";


type Doc = MarketingStoredDocument;
/** What calls a document into being, as the engine reads it. */
export type MarketingTrigger = NonNullable<
  MarketingNextFacts["triggers"]>[number];

/** The documents that are submitted, signed or released and are also the
 * current of their kind: a newer version, or a superseded one, calls for
 * no work. What each starts is its row's (`startsOn`, the calendar and
 * the paid plan only once released). */
/** Each order's newest versions: where the client has two, one order's
 * later calendar never puts another's out of force. */
function newest(v: MarketingView): (d: Doc) => boolean {
  const apart = (v.jobs ?? []).length > 1;
  const of = (d: Doc) => apart ? d.jobNumber ?? "" : "";
  const groups = new Map([...new Set(v.docs.map(of))].map((job) => [job,
    marketingCurrent(apart ? v.docs.filter((d) => of(d) === job)
      .map(marketingHaveOf) : v.have)]));
  return (d) => groups.get(of(d))!.some((h) => h.artifact
    === d.envelope.artifact && h.version === d.envelope.version);
}

function released(v: MarketingView) {
  const live = newest(v);
  return v.docs.filter((d) => ["in-review", "signed-off", "released"]
    .includes(d.envelope.status) && live(d))
    .map((d) => ({ artifact: d.envelope.artifact,
      version: d.envelope.version, status: d.envelope.status,
      ...(d.key === undefined ? {} : { key: d.key }),
      // its own, never that of another document of the same version
      period: d.period ?? v.period,
      body: d.envelope.artifact === "content-calendar"
        ? marketingLiveBody(d, v.docs) : d.body }));
}

/** The order of the document that opened a step: the one it is on, or
 * the one whose release started it. `null` where none opened it. */
export function marketingOpenerOf(v: MarketingView, s: MarketingStep):
  { jobNumber?: string | undefined } | null {
  const on = (artifact: string, version: number, period?: string,
    key?: string) => v.docs.find((d) => d.envelope.artifact === artifact
    && d.envelope.version === version
    && (!period || !d.period || d.period === period)
    && (key === undefined || d.key === undefined || d.key === key));
  if (s.kind !== "start") {
    return on(s.artifact, s.version, s.period, s.key) ?? null;
  }
  if (s.key === undefined) return null;
  const t = marketingPlanTriggers(released(v)).find((x) =>
    x.artifact === s.artifact && x.key === s.key
    && (!s.period || x.period === s.period));
  const from = t && "document" in t.from ? t.from.document : undefined;
  return from ? on(from.artifact, from.version, t!.period, s.key) ?? null
    : null;
}

const DECLARES = ["piece-is-generated", "piece-needs-compositing"];

/** What a slot's own production plan declares of the piece: the latest
 * plan of its key that is signed off, read from its body. */
export function marketingDeclaredOf(v: MarketingView, key: string,
  jobNumber: string | undefined): string[] {
  const plan = v.docs.filter((d) => d.envelope.artifact === "production-plan"
    && d.key === key && ["signed-off", "released"].includes(d.envelope.status)
    // never another order's plan
    && marketingSameOrder(d, { jobNumber }, v.jobs ?? []) === "yes")
    .sort((a, b) => b.envelope.version - a.envelope.version)[0];
  const said = (plan?.body as { piece?: { declares?: unknown } } | undefined)
    ?.piece?.declares;
  return Array.isArray(said) ? said.filter((x): x is string =>
    typeof x === "string" && DECLARES.includes(x)) : [];
}

/** Adds to each slot's trigger what its production plan declares. */
function withDeclared(v: MarketingView, ts: MarketingTrigger[]):
  MarketingTrigger[] {
  return ts.map((raw) => {
    const t = raw as { key: string; period: string; conditions?: string[];
      from: { document?: { artifact: string; version: number } } };
    const from = t.from.document;
    const more = marketingDeclaredOf(v, t.key, v.docs.find((d) =>
      d.envelope.artifact === from?.artifact
      && d.envelope.version === from.version
      && (!d.period || d.period === t.period))?.jobNumber);
    return more.length === 0 ? raw : { ...t, conditions: [...new Set([
      ...(t.conditions ?? []), ...more])] };
  });
}

/** The triggers: a released calendar's slots, a released plan's
 * campaigns, the events that call for a document, and the requests. A
 * slot's trigger carries what the calendar declares of its piece (a
 * video, Arabic, copy), which the engine adds to the client's own
 * conditions when it judges the start. */
export async function marketingTriggers(ops: MarketingStoreOps,
  v: MarketingView):
  Promise<MarketingTrigger[]> {
  const out: MarketingTrigger[] = withDeclared(v,
    marketingPlanTriggers(released(v)));
  const ev = await marketingKeptAll(ops, v.client, "callback-event");
  if (ev.is === "unread") throw new Error(ev.why);
  const through = await letThrough(ops, v.client);
  for (const e of ev.records.map((r) => r.record)) {
    if (!through(e)) continue;
    if (e.kind === "deauthorisation" || e.kind === "data-deletion") {
      out.push({ artifact: "escalation", key: e.id, period: v.period,
        from: { event: e.kind } });
    }
  }
  const asked = await marketingKeptAll(ops, v.client, "client-request");
  if (asked.is === "unread") throw new Error(asked.why);
  for (const r of asked.records.map((x) => x.record)) {
    if (!marketingPeriodHas(v.period, marketingGulfDay(r.at))) continue;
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

type Steps = MarketingAnswer<{ steps: MarketingStep[];
  blocked: MarketingBlocked[] }, "facts-unreadable">;

/** The open steps now, and what cannot move. The engine adds the Arabic
 * editor to the reviewers of any version that carries Arabic. */
export function marketingStepsOf(v: MarketingView,
  triggers: readonly MarketingTrigger[]): Steps {
  const asked = marketingAskedReviewers(v.scope);
  const have = v.have.map((h) => {
    const d = v.docs.find((x) => x.envelope.artifact === h.artifact
      && x.envelope.version === h.version && x.key === h.key);
    const no = marketingReviewersNotAsked(h.artifact, d?.body);
    const every = marketingOnboardingReviewers(h.artifact);
    if (every !== null) return { ...h, requiredReviewers: every.filter(
      (r) => !no.includes(r)) };
    return no.length === 0 ? h : { ...h, requiredReviewers:
      asked.filter((r) => !no.includes(r)) };
  });
  // Until a budget is entered the scope is not known: all are made.
  const sold = v.scopeKnown === true ? v.scope : null;
  const unsoldOut = (x: { artifact?: string | undefined }) =>
    x.artifact === undefined || marketingAssessmentSold(x.artifact, sold);
  const r = marketingNextSteps(marketingWaiveUnsold(have, sold), {
    client: v.client, period: v.period, today: v.today, level: v.level,
    ...(v.hold === undefined ? {} : { hold: v.hold }), scope: v.scope,
    major: v.major, conditions: v.conditions, standing: v.standing,
    paidAdvertising: v.paidAdvertising, triggers: [...triggers],
    briefUnknown: v.briefUnknown,
    stockHolds: v.stockHolds, orders: v.orders,
    ...(v.sourceReady === undefined ? {}
      : { sourceReady: v.sourceReady }),
    requiredReviewers: marketingAskedReviewers(v.scope) });
  if (!r.ok) {
    return marketingRefuse("facts-unreadable", "the next steps are refused");
  }
  const held = marketingPlanSlots(released(v)).blocked.map((b) => ({
    artifact: b.artifact, version: b.version, period: b.period, key: b.key,
    why: b.why }));
  return { ok: true, blocked: [...r.blocked, ...held].filter(unsoldOut),
    steps: marketingByDependency(marketingDropUnsoldSteps(r.steps,
      sold)) };
}
