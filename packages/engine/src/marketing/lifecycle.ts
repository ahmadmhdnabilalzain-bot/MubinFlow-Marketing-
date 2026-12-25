import { z } from "zod";
import {
  MARKETING_ORDER,
  MARKETING_PIECE_STARTS_WHEN,
  MARKETING_TRIGGER_EVENT_KINDS,
  MarketingAgentId,
  MarketingArtifactId,
  MarketingClientId,
  MarketingPeriod,
  marketingPeriodHas,
  marketingPeriodShift,
  marketingPeriodsApart,
  MarketingServiceId,
  MarketingStatus,
  MARKETING_RUNAWAY_ITEMS,
} from "@payroll/contract";
import {
  marketingCatalogueEntry,
  marketingIsPaidArtifact,
  marketingIsoWeek,
  marketingLifecycleRow,
  marketingParse,
  marketingPaidReason,
  marketingPlanClosure,
  marketingReadableDate,
  marketingRefuse,
  marketingServiceOf,
  marketingWeekThursday,
} from "./common";
import type { MarketingRefusal } from "./common";
import {
  MarketingStartOptionsShape,
  marketingCurrent,
  marketingIdentity,
  marketingStartCheck,
  marketingStartIndex,
} from "./gates";
import type { MarketingHave, MarketingStartIndex } from "./gates";
import { marketingWaitsFor } from "./brief-standing";
import { marketingMovesFor } from "./lifecycle-moves";
import type { MarketingBlocked, MarketingStep }
  from "./lifecycle-moves";
import { marketingSourceReopens } from "./source-reopen";
import {
  marketingHoldProvisional,
  marketingProvisionalReopens,
} from "./lifecycle-provisional";
import { marketingHoldFigures } from "./lifecycle-figures";
import { MARKETING_TRIGGERED, MarketingTrigger } from "./triggers";

export type { MarketingBlocked, MarketingStep } from "./lifecycle-moves";

/** Every reason the next steps are refused. */
export const MARKETING_NEXT_CODES = ["invalid-input"] as const;
/** A reason the next steps are refused. */
export type MarketingNextCode = (typeof MARKETING_NEXT_CODES)[number];

/** A document that exists, with what `status.ts` also needs to know. */
export type MarketingHaveDoc = MarketingHave & {
  reviewedBy?: readonly MarketingAgentId[];
  approved?: boolean;
  /** The row's own reviewers asked for on this document; it replaces the
   * facts' list, which is only a default. */
  requiredReviewers?: readonly MarketingAgentId[];
  /** True when the document carries Arabic (the caller decides it with
   * `marketingCarriesArabic`): the Arabic editor reviews it only if its
   * row lists the editor. */
  carriesArabic?: boolean;
  /** How many times the document has been returned. */
  returns?: number;
  /** The document waits for a source to read the leaders' figures. */
  waitsForSource?: boolean;
  /** The assumed brief fields the document was written on. */
  provisional?: readonly string[];
  /** The assumed or not-known money figures still open in the body. */
  figures?: readonly string[];
  /** The documents it is built from, as it names them. */
  builtFrom?: readonly { artifact: string; version: number }[];
};

const Doc = z.object({
  artifact: MarketingArtifactId,
  version: z.number().int().min(1),
  status: MarketingStatus,
  clientApproved: z.boolean(),
  period: MarketingPeriod.optional(),
  key: z.string().min(1).max(MARKETING_RUNAWAY_ITEMS).optional(),
  reviewedBy: z.array(MarketingAgentId).optional(),
  approved: z.boolean().optional(),
  requiredReviewers: z.array(MarketingAgentId).optional(),
  carriesArabic: z.boolean().optional(),
  returns: z.number().int().min(0).optional(),
  /** The document waits for a source to read the leaders' figures. */
  waitsForSource: z.boolean().optional(),
  provisional: z.array(z.string()).optional(),
  figures: z.array(z.string()).optional(),
  builtFrom: z.array(z.strictObject({ artifact: z.string(),
    version: z.number().int().min(1) })).optional(),
});
const Facts = z.object({
  client: MarketingClientId,
  period: MarketingPeriod,
  today: z.string().refine(marketingReadableDate,
    { message: "a readable local date" }),
  level: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  hold: z.enum(["no-plan", "paused"]).optional(),
  paidAdvertising: z.enum(["allowed", "prohibited", "unknown"]).optional(),
  scope: z.array(MarketingServiceId),
  major: z.boolean(),
  conditions: z.array(z.string()),
  requiredReviewers: z.array(MarketingAgentId).optional(),
  standing: z.array(z.unknown()).optional(),
  triggers: z.array(z.unknown()).optional(),
  briefUnknown: z.array(z.string()).optional(),
  /** The fields of the signed brief that hold an assumed value. */
  briefAssumed: z.array(z.string()).optional(),
  /** Promoted products held back by the brief's stock record. */
  stockHolds: z.array(z.strictObject({ product: z.string(),
    why: z.enum(["out-of-stock", "not-on-record"]) })).optional(),
  /** A source can read public accounts now for this client. */
  sourceReady: z.boolean().optional(),
  /** The job's order and each order's payment (LEDGER 4lo, 4lt): the
   * build waits for its own order. With no order named, a monthly plan
   * is the client's order of the period. */
  order: z.string().optional(),
  orders: z.array(z.strictObject({ id: z.string(), paid: z.boolean(),
    note: z.string().optional() })).optional(),
  /** The job is our own site, recorded as such: payment is exempt. */
  ownSite: z.boolean().optional(),
});

/** What holds for the client now: the period, the level and, at 0, why
 * (`hold`), the scope, the conditions, the client's local date, its
 * standing releases, and the triggers that call for work. A trigger
 * that does not read is answered in `blocked`, the rest still are.
 * `briefUnknown` lists the fields of the signed brief that are still
 * "not known": a start that needs one of them waits, and `blocked`
 * names the fields. */
export type MarketingNextFacts = z.input<typeof Facts>;

/** The answer: every step open now, and what cannot move. */
export type MarketingNextAnswer =
  | { ok: true; steps: MarketingStep[]; blocked: MarketingBlocked[] }
  | MarketingRefusal<MarketingNextCode>;

type F = z.output<typeof Facts> & { closure?: ReadonlySet<string> };
type D = z.output<typeof Doc>;
type Out = { steps: MarketingStep[]; blocked: MarketingBlocked[] };
type Options = z.output<typeof MarketingStartOptionsShape>;

const ORDER = Object.values(MARKETING_ORDER).flat() as MarketingArtifactId[];
const place = (id?: MarketingArtifactId) => {
  const i = id === undefined ? -1 : ORDER.indexOf(id);
  return i < 0 ? ORDER.length : i;
};
const text = (a?: string) => a ?? "";
const compare = (a: { artifact?: MarketingArtifactId | undefined;
  period?: string | undefined; key?: string | undefined;
  version?: number | undefined; trigger?: number | undefined },
b: typeof a): number =>
  place(a.artifact) - place(b.artifact)
  || text(a.period).localeCompare(text(b.period))
  || text(a.key).localeCompare(text(b.key))
  || (a.version ?? 0) - (b.version ?? 0)
  || (a.trigger ?? 0) - (b.trigger ?? 0);

const before = (p: string) => marketingPeriodShift(p, -1) ?? p;

/** The live document that is this identity's own, for the period. */
function existing(id: MarketingArtifactId, live: readonly D[], f: F,
  week: string | null): D | undefined {
  const own = live.filter((h) => h.artifact === id);
  const word = marketingLifecycleRow(id)?.cadence;
  if (word === "once") return own[0];
  if (word === "weekly") return own.find((h) => h.key === week);
  if (word === "monthly") return own.find((h) => h.period === f.period);
  return own.find((h) => h.period !== undefined
    && (marketingPeriodsApart(f.period, h.period) ?? -1) >= 0
    && (marketingPeriodsApart(f.period, h.period) ?? 3) <= 2);
}

/** Whether a start may be made now: not while paused, and with no plan
 * only a document that leads to the first plan. */
function may(id: MarketingArtifactId, f: F): boolean {
  if (f.level !== 0) return true;
  return f.hold === "no-plan" && f.closure?.has(id) === true;
}

/** A paid document waits for an allowing verdict, whatever the scope. */
function paidBarred(id: MarketingArtifactId, f: F): boolean {
  return marketingIsPaidArtifact(id)
    && marketingPaidReason(f.paidAdvertising) !== null;
}

function options(f: F, week: string | null, over: Partial<Options> = {}):
  Options {
  return { scope: f.scope, period: f.period, conditions: f.conditions,
    ...(week === null ? {} : { week }),
    ...(f.order === undefined ? {} : { order: f.order }),
    ...(f.orders === undefined ? {} : { orders: f.orders }),
    ...(f.ownSite === undefined ? {} : { ownSite: f.ownSite }), ...over };
}

/** The version this artifact may start now, or null. */
function startable(id: MarketingArtifactId, live: readonly D[],
  index: MarketingStartIndex, f: F, week: string | null): 1 | 2 | null {
  const o = options(f, week);
  const cur = existing(id, live, f, week);
  if (!cur) return marketingStartCheck(id, index, o).ok ? 1 : null;
  const first = cur.version === 1
    && (cur.status === "signed-off" || cur.status === "released");
  if (!first || !marketingLifecycleRow(id)?.needsV2) return null;
  return marketingStartCheck(id, index, { ...o, version: 2 }).ok ? 2 : null;
}

/** The documents that start by themselves. A weekly one is made once for
 * each ISO week, whatever the host's period, and is filed under the
 * period that holds the week's Thursday (the ISO rule that gives a week
 * to one year). A week whose Thursday falls outside this period is
 * left to the period that holds it. */
function selfStarts(live: readonly D[], index: MarketingStartIndex, f: F):
  MarketingStep[] {
  const week = marketingIsoWeek(f.today);
  const thu = marketingWeekThursday(f.today);
  const filed = thu !== null && marketingPeriodHas(f.period, thu)
    ? f.period : null;
  return ORDER.flatMap((id) => {
    const e = marketingCatalogueEntry(id);
    const word = marketingLifecycleRow(id)?.cadence ?? "";
    const service = marketingServiceOf(id);
    if (!e?.inProduct || service === undefined || !f.scope.includes(service)
      || paidBarred(id, f)
      || (MARKETING_TRIGGERED as readonly string[]).includes(word)
      || !may(id, f)) return [];
    const weekly = word === "weekly";
    if (weekly && (week === null || filed === null)) return [];
    const version = startable(id, live, index, f, week);
    if (version === null) return [];
    const at = word === "once" ? {} : weekly
      ? { period: filed as string, key: week as string }
      : { period: f.period };
    return [{ kind: "start" as const, artifact: id, version, ...at,
      by: e.producer }];
  });
}

type Trigger = z.output<typeof MarketingTrigger>;

/** What the triggers are judged against, read once. */
type Seen = {
  made: Set<string>;
  released: Set<string>;
  dups: Map<string, number>;
};

function seenOf(have: readonly D[]): Seen {
  return { made: new Set(have.map((h) => marketingIdentity(h))),
    // A document stands for what it starts once it is submitted, signed
    // or released (its row says which: `startsOn`).
    released: new Set(have.filter((h) => ["in-review", "signed-off",
      "released"].includes(h.status)).map((h) =>
      `${h.artifact}/${h.version}/${marketingLifecycleRow(h.artifact)
        ?.cadence === "once" ? "" : h.period ?? ""}`)), dups: new Map() };
}

/** Why a trigger cannot be answered, or null. */
function trouble(t: Trigger, seen: Seen, f: F): string | null {
  if (t.period !== f.period) return "The trigger is not for this period.";
  const parsed = MarketingArtifactId.safeParse(t.artifact);
  if (!parsed.success) return "No such document.";
  const id = parsed.data;
  const word = marketingLifecycleRow(id)?.cadence ?? "";
  if (!(MARKETING_TRIGGERED as readonly string[]).includes(word)) {
    return "This document starts by itself, not from a trigger.";
  }
  const service = marketingServiceOf(id);
  if (paidBarred(id, f)) return marketingPaidReason(f.paidAdvertising);
  if (service === undefined || !f.scope.includes(service)) {
    return "The document is out of scope.";
  }
  if (marketingCatalogueEntry(id)?.inProduct !== true) {
    return "The document is outside the product.";
  }
  return fromTrouble(t, seen);
}

function fromTrouble(t: Trigger, seen: Seen): string | null {
  const from = t.from;
  if ("event" in from) {
    return (MARKETING_TRIGGER_EVENT_KINDS as readonly string[])
      .includes(from.event) ? null : "The event is not a known kind.";
  }
  const named = from.document;
  if (named.artifact === t.artifact) {
    return "A document cannot call for one of its own kind.";
  }
  const once = marketingLifecycleRow(named.artifact as MarketingArtifactId)
    ?.cadence === "once";
  const periods = once ? [""] : [t.period, before(t.period)];
  return periods.some((p) => seen.released.has(
    `${named.artifact}/${named.version}/${p}`)) ? null
    : "The document it names is not released for this period or the last.";
}

/** Whether a piece's document is wanted at all: a document that lists
 * `startsWhenAny` starts only where one of those conditions holds (a
 * generation plan only for a piece that is generated). A document that
 * is not wanted is neither started nor blocked. */
function startsWhenHeld(id: MarketingArtifactId,
  conditions: readonly string[]): boolean {
  const any = (MARKETING_PIECE_STARTS_WHEN as Record<string,
    readonly string[] | undefined>)[id];
  return any === undefined || any.some((c) => conditions.includes(c));
}

/** One answer for each trigger, by its place in the list: a start, or
 * the reason it is not one. */
function triggered(index: MarketingStartIndex, seen: Seen, f: F): Out {
  const out: Out = { steps: [], blocked: [] };
  (f.triggers ?? []).forEach((raw, i) => {
    const p = marketingParse(MarketingTrigger, raw);
    const no = (why: string, t?: Trigger) => out.blocked.push({
      trigger: i, ...(t ? { artifact: t.artifact as MarketingArtifactId,
        period: t.period, key: t.key } : {}), why });
    if (!p.ok) return no(`Trigger ${i + 1} does not read.`);
    const t = p.data;
    const why = trouble(t, seen, f);
    if (why !== null) return no(why, t);
    const doc = { artifact: t.artifact as MarketingArtifactId,
      period: t.period, key: t.key };
    const id = marketingIdentity(doc);
    const first = seen.dups.get(id);
    if (first !== undefined) {
      return no(`The same as trigger ${first + 1}.`, t);
    }
    seen.dups.set(id, i);
    if (seen.made.has(id)) return no("Already made.", t);
    if (!may(doc.artifact, f)) return no(f.hold === "no-plan"
      ? "No approved plan yet, and this does not lead to one."
      : "The service is paused.", t);
    const asked = "event" in t.from ? ["work-from-request"] : [];
    const conditions = [...new Set([...f.conditions, ...asked,
      ...(t.conditions ?? [])])];
    if (!startsWhenHeld(doc.artifact, conditions)) return;
    const gate = marketingStartCheck(doc.artifact, index,
      options(f, null, { period: t.period, key: t.key, conditions }));
    if (!gate.ok) {
      return no("Not ready: " + gate.missing.map((m) => m.artifact)
        .join(", ") + ".", t);
    }
    const e = marketingCatalogueEntry(doc.artifact)!;
    out.steps.push({ kind: "start", ...doc, version: 1, by: e.producer });
  });
  return out;
}

/** What comes next for a client: every step open now, with who takes
 * it, and the documents that cannot move and why. A document that
 * starts by itself (once, monthly, weekly, quarterly) starts when its
 * gate opens; every other starts only from a trigger. Nothing starts
 * while paused or out of scope. A signed-off document is client-approved,
 * released under a standing release that covers it, or shown by its
 * producer. The same documents in any order give the same list. */
export function marketingNextSteps(
  have: readonly MarketingHaveDoc[],
  facts: MarketingNextFacts,
): MarketingNextAnswer {
  const { live, retired } = sorted(have);
  const h = marketingParse(z.array(Doc), live);
  const sold = soldScope(facts);
  const f = marketingParse(Facts, sold.facts);
  if (!h.ok || !f.ok) {
    return marketingRefuse("invalid-input", "The next-steps input is not "
      + "valid.");
  }
  try {
    const r = assemble(h.data, f.data);
    return r.ok ? { ...r, blocked: [...r.blocked, ...retired,
      ...sold.gone] } : r;
  } catch {
    return marketingRefuse("invalid-input", "The next-steps input is not "
      + "valid.");
  }
}

/** A store may hold documents of work no longer done (5di): each is
 * refused by name in `blocked`, and the rest go on. */
function sorted(have: readonly MarketingHaveDoc[]) {
  const gone = (d: MarketingHaveDoc) => typeof d?.artifact === "string"
    && !MarketingArtifactId.safeParse(d.artifact).success;
  const list = Array.isArray(have) ? have : [];
  return { live: Array.isArray(have) ? list.filter((d) => !gone(d)) : have,
    retired: list.filter(gone).map((d): MarketingBlocked => ({
      version: d.version, why: `${d.artifact} is no longer made; the `
        + "stored copy is kept as a record." })) };
}

/** A stored scope may name a service we no longer sell. */
function soldScope(facts: MarketingNextFacts) {
  const all: unknown = facts?.scope;
  if (!Array.isArray(all)) return { facts, gone: [] };
  const old = all.filter((x) => typeof x === "string"
    && !MarketingServiceId.safeParse(x).success);
  return { facts: { ...facts, scope: all.filter((x) => !old.includes(x)) },
    gone: old.map((x): MarketingBlocked => (
      { why: `${x} is no longer sold; nothing is made for it.` })) };
}

function assemble(have: D[], given: z.output<typeof Facts>):
  MarketingNextAnswer {
  const f: F = given.level === 0 && given.hold === "no-plan"
    ? { ...given, closure: marketingPlanClosure(given) } : given;
  const live = marketingCurrent(have);
  const index = marketingStartIndex(live);
  const moves = live.map((d) => marketingMovesFor(d, f));
  const t = triggered(index, seenOf(have), f);
  const starts = selfStarts(live, index, f);
  const again = [...marketingSourceReopens(live, f.sourceReady),
    ...marketingProvisionalReopens(live, f.briefAssumed ?? [])]
    .filter((s) => may(s.artifact, f));
  const held = awaiting([...starts, ...t.steps, ...again],
    f.briefUnknown ?? []);
  const mv = marketingHoldProvisional(moves.flatMap((m) => m.steps),
    live, f);
  const go = marketingHoldProvisional(held.go, live, f);
  const fm = marketingHoldFigures(mv.steps, live, have);
  const fg = marketingHoldFigures(go.steps, live, have);
  return { ok: true,
    steps: [...fm.steps.sort(compare), ...fg.steps.sort(compare)],
    blocked: [...moves.flatMap((m) => m.blocked), ...t.blocked,
      ...held.wait, ...mv.blocked, ...go.blocked, ...fm.blocked,
      ...fg.blocked].sort(compare) };
}

/** Starts split by whether the client's answers are all in: a start
 * that needs a field still "not known" waits and names the fields. */
function awaiting(starts: readonly MarketingStep[],
  unknown: readonly string[]):
  { go: MarketingStep[]; wait: MarketingBlocked[] } {
  const go: MarketingStep[] = [];
  const wait: MarketingBlocked[] = [];
  for (const s of starts) {
    const fields = marketingWaitsFor(s.artifact, unknown);
    if (fields.length === 0) go.push(s);
    else {
      wait.push({ artifact: s.artifact, version: s.version,
        ...(s.period === undefined ? {} : { period: s.period }),
        ...(s.key === undefined ? {} : { key: s.key }), fields,
        why: "Waits for the client's answer: " + fields.join(", ") });
    }
  }
  return { go, wait };
}
