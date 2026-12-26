import { z } from "zod";
import {
  marketingTaskPiece,
  MARKETING_PIECE_DOCUMENTS,
  MarketingArtifactId,
  MarketingPeriod,
  marketingPeriodsApart,
  MarketingServiceId,
  MarketingStatus,
  MARKETING_RUNAWAY_ITEMS,
} from "@payroll/contract";
import {
  marketingCatalogueEntry,
  marketingLifecycleRow,
  marketingParse,
  marketingServiceOf,
} from "./common";
import type { MarketingNeed } from "./common";
import { MARKETING_TRIGGERED } from "./triggers";
import type { OrderPayment } from "./pay-gate";
import { marketingCited, marketingPayRefusal, marketingSkipRefusal }
  from "./gates-order";
import { marketingBrandRefusal } from "./gates-brand";

/** Every reason a start is refused. */
export const MARKETING_GATE_CODES = [
  "invalid-input",
  "unknown-artifact",
  "out-of-scope",
  "not-in-product",
  "needs-missing",
  "not-applicable",
  "unpaid",
  "no-brand-source",
] as const;
/** A reason a start is refused. */
export type MarketingGateCode = (typeof MARKETING_GATE_CODES)[number];

/** An artifact that exists for the client: a live version, and the
 * period it belongs to when its cadence has one. */
export type MarketingHave = {
  artifact: MarketingArtifactId;
  version: number;
  status: MarketingStatus;
  clientApproved: boolean;
  period?: string | undefined;
  /** What names the document among those of its period: the week of a
   * weekly document, the slot, campaign or event of a triggered one. */
  key?: string | undefined;
};

/** What a start is judged against: the scope, the period, the
 * conditions that hold (`whenId`s), and which version is to start. */
export type MarketingStartOptions = {
  scope: readonly MarketingServiceId[];
  period: string;
  conditions: readonly string[];
  version?: 1 | 2;
  /** The ISO week of the client's local date: a weekly document's
   * need is met by a version of that week. */
  week?: string;
  /** The key of the document that starts (its slot, campaign or
   * event): a need of the same triggered cadence is met only by a
   * version carrying it. */
  key?: string;
  /** The job's order and the payment of each order (LEDGER 4lt): the
   * host reads them from the book. */
  order?: string;
  orders?: readonly OrderPayment[];
  /** The job is our own site, recorded as such: payment is exempt. */
  ownSite?: boolean;
};

/** A need that is not met, and what is there instead. */
export type MarketingMissing = {
  artifact: MarketingArtifactId;
  needed: "draft" | "signed-off";
  version?: number;
  clientApproved?: true;
  there: { version: number; status: MarketingStatus;
    clientApproved: boolean } | null;
};

/** The answer: `ok`, what is missing, and the conditions to declare. */
export type MarketingStartResult = {
  ok: boolean;
  code?: MarketingGateCode;
  message?: string;
  missing: MarketingMissing[];
  advice: MarketingNeed[];
  /** Inputs the document cites, those of its `cites` that exist. */
  cite?: MarketingArtifactId[];
};

const HaveShape = z.object({
  artifact: MarketingArtifactId,
  version: z.number().int().min(1),
  status: MarketingStatus,
  clientApproved: z.boolean(),
  period: MarketingPeriod.optional(),
  key: z.string().min(1).max(MARKETING_RUNAWAY_ITEMS).optional(),
});
export const MarketingStartOptionsShape = z.object({
  scope: z.array(MarketingServiceId),
  period: MarketingPeriod,
  conditions: z.array(z.string()),
  version: z.union([z.literal(1), z.literal(2)]).optional(),
  week: z.string().regex(/^\d{4}-W\d{2}$/).optional(),
  key: z.string().min(1).max(MARKETING_RUNAWAY_ITEMS).optional(),
  /** The job's order (LEDGER 4lt) and the payment of each order: the
   * build waits for its own order's payment. */
  order: z.string().optional(),
  orders: z.array(z.strictObject({ id: z.string(), paid: z.boolean(),
    note: z.string().optional() })).optional(),
  ownSite: z.boolean().optional(),
});

const DONE: readonly MarketingStatus[] = ["signed-off", "released"];
const PERIODIC = ["weekly", "monthly", "quarterly"];
const TRIGGERED: readonly string[] = MARKETING_TRIGGERED;
const PIECE = new Set<string>(Object.values(MARKETING_PIECE_DOCUMENTS)
  .flat());

/** True for a document the data says is made for each piece of a
 * calendar: it shares its key with the other documents of its piece. */
export function marketingIsPieceDocument(artifact: string): boolean {
  return PIECE.has(artifact);
}

/** A period key starts with its first day, so keys order by start. */
const NO_PERIOD = "0000-00-00-1d";

/** True when this cadence keeps one current version for each period. */
export function marketingIsPeriodic(artifact: MarketingArtifactId):
  boolean {
  return PERIODIC.includes(marketingLifecycleRow(artifact)?.cadence ?? "");
}

function wantedVersion(n: MarketingNeed): number {
  return n.version === undefined ? 1 : Number(n.version.replace(/^v/, ""));
}

function met(n: MarketingNeed, h: MarketingHave | undefined): boolean {
  if (!h) return false;
  if (n.status === "signed-off" && !DONE.includes(h.status)) return false;
  if (n.clientApproved === true && !h.clientApproved) return false;
  return h.version >= wantedVersion(n);
}

function missingOf(n: MarketingNeed, h: MarketingHave | undefined) {
  const m: MarketingMissing = {
    artifact: n.artifact,
    needed: n.status,
    there: h
      ? { version: h.version, status: h.status,
        clientApproved: h.clientApproved }
      : null,
  };
  if (n.version !== undefined) m.version = wantedVersion(n);
  if (n.clientApproved === true) m.clientApproved = true;
  return m;
}

/** Settles two versions of one number, whatever the order given. */
const tie = (h: MarketingHave): string =>
  `${h.period ?? ""}/${h.key ?? ""}/${h.status}/${h.clientApproved}`;

const newer = (a: MarketingHave, b: MarketingHave,
  periodic: boolean): boolean => periodic
  ? (a.period ?? NO_PERIOD) > (b.period ?? NO_PERIOD)
    || (a.period === b.period && (a.version > b.version
      || (a.version === b.version && tie(a) > tie(b))))
  : a.version > b.version || (a.version === b.version && tie(a) > tie(b));

/** What makes a document one of its kind: the artifact alone for one
 * that is made once, the artifact and its week for a weekly one (whatever
 * period it is filed under), else the artifact, its period and its key. */
export function marketingIdentity(h: {
  artifact: string; period?: string | undefined; key?: string | undefined;
}): string {
  try {
    const word = marketingLifecycleRow(h.artifact as MarketingArtifactId)
      ?.cadence;
    if (word === "once") return h.artifact;
    if (word === "weekly") return `${h.artifact}//${h.key ?? ""}`;
    return `${h.artifact}/${h.period ?? ""}/${h.key ?? ""}`;
  } catch {
    return "";
  }
}

/**
 * The current document of each identity: the latest version that is not
 * superseded, whatever the order of `have`.
 */
export function marketingCurrent<T extends MarketingHave>(
  have: readonly T[],
): T[] {
  try {
    if (!Array.isArray(have)) return [];
    const best = new Map<string, T>();
    for (const h of have) {
      const key = marketingIdentity(h);
      const top = best.get(key);
      if (h.status !== "superseded" && (!top || h.version > top.version
        || (h.version === top.version && tie(h) > tie(top)))) {
        best.set(key, h);
      }
    }
    return [...best.values()];
  } catch {
    return [];
  }
}

/** The live versions of every artifact, by artifact. */
export type MarketingStartIndex = Map<string, MarketingHave[]>;
type StartIndex = MarketingStartIndex;

/** Indexes the documents that exist (superseded ones left out), so a
 * start is judged without reading them all again. */
export function marketingStartIndex(have: readonly MarketingHave[]):
  MarketingStartIndex {
  const index: MarketingStartIndex = new Map();
  try {
    for (const h of have) {
      if (h.status === "superseded") continue;
      const list = index.get(h.artifact);
      if (list) list.push(h); else index.set(h.artifact, [h]);
    }
  } catch { /* what cannot be read is not indexed */ }
  return index;
}

type Ask = { period: string; week?: string | undefined;
  consumer: string | undefined; key?: string | undefined;
  piece?: boolean | undefined };

/** The versions of a needed artifact that its cadence lets count for
 * the period, best first: monthly by the period itself, weekly by the
 * consumer's own week when it is weekly and else by the period,
 * quarterly by one at most two periods old, the rest by any. */
function counting(n: MarketingNeed, live: StartIndex,
  a: Ask): MarketingHave[] {
  const own = live.get(n.artifact) ?? [];
  const word = marketingLifecycleRow(n.artifact)?.cadence;
  const sameWeek = word === "weekly" && a.consumer === "weekly"
    && a.week !== undefined;
  // A piece's document shares its key with the other documents of its
  // piece. A document made for a campaign (the creative direction) is
  // not the piece's: the piece needs the directions of its period, all
  // of them done (see `unmet`), whatever their keys.
  const keyed = a.key !== undefined && word === a.consumer
    && TRIGGERED.includes(word ?? "");
  const wide = keyed && a.piece === true && !PIECE.has(n.artifact);
  const sameKey = keyed && !wide;
  const inside = own.filter((h) => {
    if (wide) return h.period === a.period;
    if (sameKey) return h.key === a.key;
    if (sameWeek) return h.key === a.week;
    if (word === "weekly" || word === "monthly") return h.period === a.period;
    if (word !== "quarterly") return true;
    const age = h.period === undefined ? -1
      : marketingPeriodsApart(a.period, h.period) ?? -1;
    return age >= 0 && age <= 2;
  });
  const p = PERIODIC.includes(word ?? "");
  return inside.sort((x, y) => (newer(x, y, p) ? -1 : newer(y, x, p) ? 1
    : 0));
}

/** True when a piece's need is on a document of its period as a whole:
 * all of that period's must be done, and at least one must exist. */
function wideNeed(n: MarketingNeed, a: Ask): boolean {
  const word = marketingLifecycleRow(n.artifact)?.cadence;
  return a.key !== undefined && word === a.consumer
    && TRIGGERED.includes(word ?? "") && a.piece === true
    && !PIECE.has(n.artifact);
}

/** A need, with the other documents that meet it as it is: unmet only
 * when none of them is. An alternative is the same piece's, not the
 * period's, whatever its kind of document: the website build, made once
 * and keyless, is the piece of the site and of no other. */
function unmet(n: MarketingNeed, live: StartIndex, a: Ask) {
  const { anyOf, ...own } = n;
  const missing = unmetOne(own, live, a);
  if (missing === null || !anyOf) return missing;
  const other = { ...a, piece: false };
  const samePiece = (alt: MarketingNeed): StartIndex => a.key === undefined
    ? live : new Map([[alt.artifact, (live.get(alt.artifact) ?? [])
      .filter((h) => marketingTaskPiece(h) === a.key)]]);
  return anyOf.some((alt) => unmetOne(alt, samePiece(alt), other) === null)
    ? null : missing;
}

function unmetOne(n: MarketingNeed, live: StartIndex, a: Ask) {
  const list = counting(n, live, a);
  if (wideNeed(n, a)) {
    // The latest version of each direction stands for it.
    const latest = new Map<string, MarketingHave>();
    for (const h of list) {
      const top = latest.get(h.key ?? "");
      if (!top || h.version > top.version) latest.set(h.key ?? "", h);
    }
    const now = [...latest.values()];
    const open = now.find((h) => !met(n, h));
    return now.length > 0 && open === undefined ? null
      : missingOf(n, open ?? now[0]);
  }
  const weekly = marketingLifecycleRow(n.artifact)?.cadence === "weekly";
  const ok = weekly ? list.some((h) => met(n, h)) : met(n, list[0]);
  return ok ? null : missingOf(n, list[0]);
}

const refuse = (code: MarketingGateCode, message: string):
  MarketingStartResult => ({ ok: false, code, message, missing: [],
  advice: [] });

/** Says whether an artifact may start, given what exists, the scope,
 * the period and the conditions that hold. A document out of scope
 * cannot start; a need on one is no gate; a conditional need is a gate
 * only when its `whenId` holds. */
export function marketingCanStart(
  artifact: MarketingArtifactId,
  have: readonly MarketingHave[],
  options: MarketingStartOptions,
): MarketingStartResult {
  const h = marketingParse(z.array(HaveShape), have);
  const o = marketingParse(MarketingStartOptionsShape, options);
  if (!h.ok || !o.ok || typeof artifact !== "string") {
    return refuse("invalid-input", "The start input is not valid.");
  }
  const row = marketingLifecycleRow(artifact);
  const entry = marketingCatalogueEntry(artifact);
  if (!row || !entry) {
    return refuse("unknown-artifact", "The artifact has no lifecycle row.");
  }
  const { scope, period, conditions, version, week, key, order, orders,
    ownSite } = o.data;
  const inScope = (id: MarketingArtifactId) => {
    const s = marketingServiceOf(id);
    return s !== undefined && scope.includes(s);
  };
  if (!inScope(artifact)) {
    return refuse("out-of-scope", "The artifact's service is out of scope.");
  }
  if (!entry.inProduct) {
    return refuse("not-in-product", "The product does not make this.");
  }
  return judge(row, marketingStartIndex(h.data as MarketingHave[]),
    { period, conditions, version, week, key, order, orders, ownSite,
      consumer: row.cadence, piece: PIECE.has(artifact) }, inScope);
}

/** Judges a start against documents already read and indexed, and
 * options already parsed: what `marketingCanStart` does after its door,
 * for a caller that asks again and again. */
export function marketingStartCheck(
  artifact: MarketingArtifactId,
  index: MarketingStartIndex,
  o: z.output<typeof MarketingStartOptionsShape>,
): MarketingStartResult {
  try {
    const row = marketingLifecycleRow(artifact);
    const entry = marketingCatalogueEntry(artifact);
    if (!row || !entry) {
      return refuse("unknown-artifact", "The artifact has no lifecycle row.");
    }
    const inScope = (id: MarketingArtifactId) => {
      const s = marketingServiceOf(id);
      return s !== undefined && o.scope.includes(s);
    };
    if (!inScope(artifact)) {
      return refuse("out-of-scope", "The artifact's service is out of scope.");
    }
    if (!entry.inProduct) {
      return refuse("not-in-product", "The product does not make this.");
    }
    return judge(row, index, { period: o.period, conditions: o.conditions,
      version: o.version, week: o.week, key: o.key, order: o.order,
      orders: o.orders, ownSite: o.ownSite, consumer: row.cadence,
      piece: PIECE.has(artifact) }, inScope);
  } catch {
    return refuse("invalid-input", "The start input is not valid.");
  }
}

function judge(
  row: NonNullable<ReturnType<typeof marketingLifecycleRow>>,
  live: StartIndex,
  o: Ask & { conditions: readonly string[]; version?: 1 | 2 | undefined;
    order?: string | undefined; orders?: readonly OrderPayment[] | undefined;
    ownSite?: boolean | undefined },
  inScope: (id: MarketingArtifactId) => boolean,
): MarketingStartResult {
  const skipped = marketingSkipRefusal(row, o);
  if (skipped !== null) return skipped;
  const unbranded = marketingBrandRefusal(row, o.conditions);
  if (unbranded !== null) return unbranded;
  const here = (n: MarketingNeed) => n.linked === true
    || inScope(n.artifact);
  const when = (row.needsWhen ?? []).filter(here);
  const held = (n: MarketingNeed) => n.whenId !== undefined
    && o.conditions.includes(n.whenId);
  const gates = [
    ...row.needs,
    ...(o.version === 2 ? (row.needsV2 ?? []) : []),
    ...when.filter(held),
  ].filter(here);
  const advice = when.filter((n) => !held(n));
  const missing = gates.flatMap((n) => unmet(n, live, o) ?? []);
  if (missing.length === 0) {
    return marketingPayRefusal(row, o)
      ?? { ok: true, missing, advice, cite: marketingCited(row, live) };
  }
  return { ok: false, code: "needs-missing", missing, advice,
    message: `${missing.length} need(s) are not met yet.` };
}
