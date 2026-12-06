import { z } from "zod";
import {
  IsoDate,
  MARKETING_ORDER,
  MarketingAgentId,
  MarketingArtifactId,
  MarketingClientId,
  MarketingPeriod,
  MarketingServiceId,
  MarketingStatus,
} from "@payroll/contract";
import {
  marketingCatalogueEntry,
  marketingIsoWeek,
  marketingLifecycleRow,
  marketingParse,
  marketingPlanClosure,
  marketingRefuse,
  marketingServiceOf,
} from "./common";
import type { MarketingRefusal } from "./common";
import { marketingCanStart, marketingCurrent, marketingIdentity }
  from "./gates";
import type { MarketingHave } from "./gates";
import { marketingMovesFor } from "./lifecycle-moves";
import type { MarketingBlocked, MarketingStep }
  from "./lifecycle-moves";
import {
  MARKETING_EVENT_KINDS,
  MARKETING_TRIGGERED,
  MarketingTrigger,
} from "./triggers";

export type { MarketingBlocked, MarketingStep } from "./lifecycle-moves";

/** Every reason the next steps are refused. */
export const MARKETING_NEXT_CODES = ["invalid-input"] as const;
/** A reason the next steps are refused. */
export type MarketingNextCode = (typeof MARKETING_NEXT_CODES)[number];

/** A document that exists, with what `status.ts` also needs to know. */
export type MarketingHaveDoc = MarketingHave & {
  reviewedBy?: readonly MarketingAgentId[];
  approved?: boolean;
};

const Doc = z.object({
  artifact: MarketingArtifactId,
  version: z.number().int().min(1),
  status: MarketingStatus,
  clientApproved: z.boolean(),
  period: MarketingPeriod.optional(),
  key: z.string().min(1).max(80).optional(),
  reviewedBy: z.array(MarketingAgentId).optional(),
  approved: z.boolean().optional(),
});
const Facts = z.object({
  client: MarketingClientId,
  period: MarketingPeriod,
  today: IsoDate,
  level: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  hold: z.enum(["no-plan", "paused"]).optional(),
  scope: z.array(MarketingServiceId),
  major: z.boolean(),
  conditions: z.array(z.string()),
  requiredReviewers: z.array(MarketingAgentId).optional(),
  standing: z.array(z.unknown()).optional(),
  triggers: z.array(MarketingTrigger).optional(),
});

/** What holds for the client now: the period, the level and, at 0, why
 * (`hold`), the scope, the conditions, the client's local date, its
 * standing releases, and the triggers that call for work. */
export type MarketingNextFacts = z.input<typeof Facts>;

/** The answer: every step open now, and what cannot move. */
export type MarketingNextAnswer =
  | { ok: true; steps: MarketingStep[]; blocked: MarketingBlocked[] }
  | MarketingRefusal<MarketingNextCode>;

type F = z.output<typeof Facts>;
type D = z.output<typeof Doc>;

const ORDER = Object.values(MARKETING_ORDER).flat() as MarketingArtifactId[];
const place = (id: MarketingArtifactId) => {
  const i = ORDER.indexOf(id);
  return i < 0 ? ORDER.length : i;
};
const text = (a?: string) => a ?? "";
const compare = (a: { artifact: MarketingArtifactId; period?: string;
  key?: string; version?: number }, b: typeof a): number =>
  place(a.artifact) - place(b.artifact)
  || text(a.period).localeCompare(text(b.period))
  || text(a.key).localeCompare(text(b.key))
  || (a.version ?? 0) - (b.version ?? 0);

const months = (p: string) => Number(p.slice(0, 4)) * 12
  + Number(p.slice(5, 7));

/** The live document that is this identity's own, for the period. */
function existing(id: MarketingArtifactId, live: readonly D[], f: F,
  week: string | null): D | undefined {
  const own = live.filter((h) => h.artifact === id);
  const word = marketingLifecycleRow(id)?.cadence;
  if (word === "once") return own[0];
  if (word === "weekly") {
    return own.find((h) => h.period === f.period && h.key === week);
  }
  if (word === "monthly") return own.find((h) => h.period === f.period);
  return own.find((h) => h.period !== undefined
    && months(f.period) - months(h.period) >= 0
    && months(f.period) - months(h.period) <= 2);
}

const WEEKLY = (id: MarketingArtifactId) =>
  marketingLifecycleRow(id)?.cadence === "weekly";

/** The version this artifact may start now, or null. */
function startable(id: MarketingArtifactId, live: readonly D[], f: F,
  week: string | null): 1 | 2 | null {
  const o = { scope: f.scope, period: f.period, conditions: f.conditions,
    ...(week === null ? {} : { week }) };
  const cur = existing(id, live, f, week);
  if (!cur) return marketingCanStart(id, live, o).ok ? 1 : null;
  const first = cur.version === 1
    && (cur.status === "signed-off" || cur.status === "released");
  if (!first || !marketingLifecycleRow(id)?.needsV2) return null;
  return marketingCanStart(id, live, { ...o, version: 2 }).ok ? 2 : null;
}

/** Whether a start may be made now: not while paused, and with no plan
 * only a document that leads to the first plan. */
function may(id: MarketingArtifactId, f: F): boolean {
  if (f.level !== 0) return true;
  return f.hold === "no-plan" && marketingPlanClosure(f).has(id);
}

function selfStarts(live: readonly D[], f: F): MarketingStep[] {
  const week = marketingIsoWeek(f.today);
  return ORDER.flatMap((id) => {
    const e = marketingCatalogueEntry(id);
    const word = marketingLifecycleRow(id)?.cadence ?? "";
    const service = marketingServiceOf(id);
    if (!e?.inProduct || service === undefined || !f.scope.includes(service)
      || MARKETING_TRIGGERED.includes(word as never)) return [];
    if (WEEKLY(id) && week === null) return [];
    const version = startable(id, live, f, week);
    if (version === null) return [];
    const at = word === "once" ? {} : { period: f.period,
      ...(WEEKLY(id) ? { key: week as string } : {}) };
    return [{ kind: "start" as const, artifact: id, version, ...at,
      by: e.producer }];
  });
}

/** One start for each trigger that calls for a document that is in
 * scope, in the product, and not made yet, whose gate is open; and a
 * reason for each that cannot be answered. */
function triggered(have: readonly D[], live: readonly D[], f: F):
  { steps: MarketingStep[]; blocked: MarketingBlocked[] } {
  const steps: MarketingStep[] = [];
  const blocked: MarketingBlocked[] = [];
  const seen = new Set<string>();
  for (const t of f.triggers ?? []) {
    const id = `${t.artifact}/${t.period}/${t.key}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const why = trouble(t, have, f);
    const e = marketingCatalogueEntry(t.artifact as MarketingArtifactId);
    if (why !== null || !e) {
      blocked.push({ artifact: t.artifact as MarketingArtifactId,
        period: t.period, key: t.key, why: why ?? "No such document." });
      continue;
    }
    const doc = { artifact: t.artifact as MarketingArtifactId,
      period: t.period, key: t.key };
    const made = have.some((h) => marketingIdentity(h)
      === marketingIdentity(doc));
    const open = marketingCanStart(doc.artifact, live, { scope: f.scope,
      period: t.period, conditions: f.conditions, key: t.key }).ok;
    if (!made && open && may(doc.artifact, f)) {
      steps.push({ kind: "start", ...doc, version: 1, by: e.producer });
    }
  }
  return { steps, blocked };
}

function trouble(t: z.output<typeof MarketingTrigger>,
  have: readonly D[], f: F): string | null {
  const parsed = MarketingArtifactId.safeParse(t.artifact);
  if (!parsed.success) return "No such document.";
  const id = parsed.data;
  const word = marketingLifecycleRow(id)?.cadence ?? "";
  if (!MARKETING_TRIGGERED.includes(word as never)) {
    return "This document starts by itself, not from a trigger.";
  }
  const service = marketingServiceOf(id);
  if (service === undefined || !f.scope.includes(service)) {
    return "The document is out of scope.";
  }
  if (marketingCatalogueEntry(id)?.inProduct !== true) {
    return "The document is outside the product.";
  }
  const from = t.from;
  if ("event" in from) {
    return MARKETING_EVENT_KINDS.includes(from.event) ? null
      : "The event is not a known kind.";
  }
  const named = from.document;
  return have.some((h) => h.artifact === named.artifact
    && h.version === named.version && h.status === "released") ? null
    : "The document it names is not released.";
}

/** What comes next for a client: every step open now, with who takes
 * it, and the documents that cannot move and why. A document that
 * starts by itself (once, monthly, weekly, quarterly) starts when its
 * gate opens; every other starts only from a trigger. Nothing starts
 * at level 0 or out of scope. A signed-off document is client-approved,
 * released under a standing release that covers it, or shown by its
 * producer. The same documents in any order give the same list. */
export function marketingNextSteps(
  have: readonly MarketingHaveDoc[],
  facts: MarketingNextFacts,
): MarketingNextAnswer {
  const h = marketingParse(z.array(Doc), have);
  const f = marketingParse(Facts, facts);
  if (!h.ok || !f.ok) {
    return marketingRefuse("invalid-input", "The next-steps input is not "
      + "valid.");
  }
  try {
    return assemble(h.data, f.data);
  } catch {
    return marketingRefuse("invalid-input", "The next-steps input is not "
      + "valid.");
  }
}

function assemble(have: D[], f: F): MarketingNextAnswer {
  const live = marketingCurrent(have);
  const moves = live.map((d) => marketingMovesFor(d, f));
  const t = triggered(have, live, f);
  const starts = selfStarts(live, f).filter((s) => may(s.artifact, f));
  return { ok: true,
    steps: [...moves.flatMap((m) => m.steps).sort(compare),
      ...[...starts, ...t.steps].sort(compare)],
    blocked: [...moves.flatMap((m) => m.blocked), ...t.blocked]
      .sort(compare) };
}
