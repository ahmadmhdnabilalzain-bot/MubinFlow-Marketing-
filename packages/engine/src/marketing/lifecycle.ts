import { z } from "zod";
import {
  IsoDate,
  MARKETING_ACTION_CLASSES,
  MARKETING_ORDER,
  MarketingAgentId,
  MarketingArtifactId,
  MarketingClientId,
  MarketingPeriod,
  MarketingServiceId,
  MarketingStatus,
} from "@payroll/contract";
import {
  marketingApprovalRequired,
  marketingCatalogueEntry,
  marketingLifecycleRow,
  marketingRefuse,
  marketingScreenOf,
  marketingServiceOf,
} from "./common";
import type {
  MarketingCatalogueEntry,
  MarketingLifecycleRow,
  MarketingRefusal,
  MarketingScreenId,
} from "./common";
import { marketingCanStart, marketingCurrent, marketingIsPeriodic }
  from "./gates";
import type { MarketingHave } from "./gates";
import { marketingStandingCovers } from "./standing-cover";
import type { MarketingMove } from "./status";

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
  reviewedBy: z.array(MarketingAgentId).optional(),
  approved: z.boolean().optional(),
});
const Facts = z.object({
  client: MarketingClientId,
  period: MarketingPeriod,
  today: IsoDate,
  level: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  scope: z.array(MarketingServiceId),
  major: z.boolean(),
  conditions: z.array(z.string()),
  requiredReviewers: z.array(MarketingAgentId).optional(),
  standing: z.array(z.unknown()).optional(),
});

/** What holds for the client now: the period, the level, the scope, the
 * conditions, the client's local date and its standing releases. */
export type MarketingNextFacts = z.input<typeof Facts>;

/** One next step: a move or a start, and who makes it. An agent takes
 * its own steps; a person acts on a screen, and `person` says which
 * kind of person. */
export type MarketingStep = {
  kind: MarketingMove["kind"] | "start" | "show";
  artifact: MarketingArtifactId;
  version: number;
  /** The period of the document the step is on or starts. */
  period?: string;
  by: MarketingAgentId | "person" | "client";
  person?: "client";
  screen?: MarketingScreenId;
  standing?: string;
};

/** A document that cannot move, and why. */
export type MarketingBlocked = {
  artifact: MarketingArtifactId;
  version: number;
  period?: string;
  why: string;
};

/** The answer: every step open now, and what cannot move. */
export type MarketingNextAnswer =
  | { ok: true; steps: MarketingStep[]; blocked: MarketingBlocked[] }
  | MarketingRefusal<MarketingNextCode>;

type Entry = MarketingCatalogueEntry;
type Row = MarketingLifecycleRow;
type F = z.output<typeof Facts>;
type D = z.output<typeof Doc>;
type Out = { steps: MarketingStep[]; blocked: MarketingBlocked[] };

const step = (kind: MarketingStep["kind"], artifact: MarketingArtifactId,
  by: MarketingStep["by"], version = 1, period?: string): MarketingStep =>
  ({ kind, artifact, version, ...(period === undefined ? {} : { period }),
    by });
const of = (d: D, kind: MarketingStep["kind"], by: MarketingStep["by"]) =>
  step(kind, d.artifact, by, d.version, d.period);
const byPerson = (kind: "release" | "client-approve",
  d: D, standing?: string): MarketingStep => ({
  ...of(d, kind, kind === "release" ? "person" : "client"),
  person: "client", screen: marketingScreenOf(d.artifact),
  ...(standing === undefined ? {} : { standing }) });
const one = (s: MarketingStep): Out => ({ steps: [s], blocked: [] });
const none: Out = { steps: [], blocked: [] };

function inReview(d: D, e: Entry, f: F): Out {
  const done: readonly string[] = d.reviewedBy ?? [];
  const asked: readonly string[] = f.requiredReviewers ?? e.reviewers;
  const pending = e.reviewers.filter((r) => asked.includes(r)
    && !done.includes(r));
  const s = (kind: MarketingStep["kind"], by: MarketingStep["by"]) =>
    of(d, kind, by);
  if (pending.length > 0) {
    return { steps: pending.map((r) => s("review", r)), blocked: [] };
  }
  return e.signOff === null ? none : one(s("sign-off", e.signOff));
}

/** The agent that shows a document to the client: its producer, when
 * the producer owns a shown-to-client class that is in the product. */
function show(d: D, e: Entry): Out {
  const mine = MARKETING_ACTION_CLASSES.filter((c) =>
    c.owner === e.producer && c.kind === "shown-to-client");
  if (mine.some((c) => c.inProduct)) {
    return one(of(d, "show", e.producer));
  }
  const why = mine.length === 0
    ? "No class lets the producer show this document."
    : "The class that shows this document is outside the product.";
  return { steps: [], blocked: [{ artifact: d.artifact,
    version: d.version, ...(d.period === undefined ? {}
      : { period: d.period }), why }] };
}

/** The client's approval, a standing release that waives it, or the
 * release itself: what a signed-off document needs next from people. */
function release(d: D, e: Entry, r: Row, f: F): Out {
  if (r.releasedBy === "show") return show(d, e);
  if (r.clientApproval === "none" || d.clientApproved) {
    return one(byPerson("release", d));
  }
  const cover = r.clientApproval === "unless-standing"
    ? marketingStandingCovers({ artifact: d.artifact, client: f.client,
      level: f.level, today: f.today, records: (f.standing ?? []) as never[],
      waivedBy: r.waivedBy }) : null;
  return cover?.ok === true ? one(byPerson("release", d, cover.record))
    : one(byPerson("client-approve", d));
}

function signedOff(d: D, e: Entry, r: Row, f: F): Out {
  if (marketingApprovalRequired(e, f.major) && !d.approved && e.approval) {
    return one(of(d, "approve", e.approval.by));
  }
  return r.release ? release(d, e, r, f) : none;
}

function nextMove(d: D, f: F): Out {
  const e = marketingCatalogueEntry(d.artifact);
  const r = marketingLifecycleRow(d.artifact);
  if (!e || !r) return none;
  switch (d.status) {
    case "draft":
    case "changes-requested":
      if (e.signOff !== null) {
        return one(of(d, "submit", e.producer));
      }
      return d.status === "draft" && r.release ? release(d, e, r, f) : none;
    case "in-review": return inReview(d, e, f);
    case "signed-off": return signedOff(d, e, r, f);
    default: return none;
  }
}

const ORDER = Object.values(MARKETING_ORDER).flat() as MarketingArtifactId[];
const place = (id: MarketingArtifactId) => {
  const i = ORDER.indexOf(id);
  return i < 0 ? ORDER.length : i;
};
const months = (p: string) => Number(p.slice(0, 4)) * 12
  + Number(p.slice(5, 7));

/** The live document that counts as this artifact's own for the period. */
function existing(id: MarketingArtifactId, live: readonly D[], period: string):
  D | undefined {
  const own = live.filter((h) => h.artifact === id);
  if (!marketingIsPeriodic(id)) return own[0];
  const quarterly = marketingLifecycleRow(id)?.cadence === "quarterly";
  return own.find((h) => h.period !== undefined && (quarterly
    ? months(period) - months(h.period) >= 0
      && months(period) - months(h.period) <= 2
    : h.period === period));
}

/** The version this artifact may start now, or null. */
function startable(id: MarketingArtifactId, live: readonly D[], f: F):
  1 | 2 | null {
  const o = { scope: f.scope, period: f.period, conditions: f.conditions };
  const cur = existing(id, live, f.period);
  if (!cur) return marketingCanStart(id, live, o).ok ? 1 : null;
  const first = cur.version === 1
    && (cur.status === "signed-off" || cur.status === "released");
  if (!first || !marketingLifecycleRow(id)?.needsV2) return null;
  return marketingCanStart(id, live, { ...o, version: 2 }).ok ? 2 : null;
}

function work(d: { artifact: MarketingArtifactId }, f: F): boolean {
  const s = marketingServiceOf(d.artifact);
  return s !== undefined && f.scope.includes(s)
    && marketingCatalogueEntry(d.artifact)?.inProduct === true;
}

function starts(live: readonly D[], f: F): MarketingStep[] {
  if (f.level === 0) return [];
  return ORDER.filter((id) => work({ artifact: id }, f)).flatMap((id) => {
    const version = startable(id, live, f);
    const e = marketingCatalogueEntry(id);
    return version === null || !e ? []
      : [step("start", id, e.producer, version,
        marketingIsPeriodic(id) ? f.period : undefined)];
  });
}

/** What comes next for a client: every step open now, with who takes
 * it, and the documents that cannot move and why. It starts only what
 * is in scope, in the product and gated open, never at level 0; a
 * signed-off document is client-approved, released by a standing
 * release that covers it (`marketingStandingCovers`), or shown by its
 * producer when its row says `releasedBy: "show"`. */
export function marketingNextSteps(
  have: readonly MarketingHaveDoc[],
  facts: MarketingNextFacts,
): MarketingNextAnswer {
  const h = z.array(Doc).safeParse(have);
  const f = Facts.safeParse(facts);
  if (!h.success || !f.success) {
    return marketingRefuse("invalid-input", "The next-steps input is not "
      + "valid.");
  }
  const live = marketingCurrent(h.data);
  const moves = live.filter((d) => work(d, f.data))
    .sort((a, b) => place(a.artifact) - place(b.artifact))
    .map((d) => nextMove(d, f.data));
  return { ok: true,
    steps: [...moves.flatMap((m) => m.steps), ...starts(live, f.data)],
    blocked: moves.flatMap((m) => m.blocked) };
}
