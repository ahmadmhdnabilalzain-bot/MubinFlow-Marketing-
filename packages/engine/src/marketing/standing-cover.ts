import { z } from "zod";
import {
  IsoDate,
  MARKETING_ACTION_CLASSES,
  MARKETING_STANDING_RELEASES,
  MarketingArtifactId as ArtifactIdShape,
  MarketingClientId,
  MarketingStandingRelease,
  MarketingStandingUsage as UsageShape,
  Money,
  marketingPeriodHas,
} from "@payroll/contract";
import type {
  MarketingArtifactId,
  MarketingStandingUsage,
} from "@payroll/contract";
import {
  marketingCatalogueEntry,
  marketingLifecycleRow,
  marketingRefuse,
} from "./common";
import type { MarketingRefusal } from "./common";
import { marketingFilsOf } from "./spend";

/** One row of the action classes. */
export type MarketingActionClass = (typeof MARKETING_ACTION_CLASSES)[number];

/** Every reason a standing release does not fit an action. */
export const MARKETING_FIT_CODES = [
  "invalid-request",
  "no-record",
  "record-wrong-kind",
  "record-wrong-client",
  "record-wrong-owner",
  "record-not-active",
  "record-out-of-dates",
  "record-level-too-high",
  "record-wrong-platform",
  "record-wrong-item",
  "record-states-nothing",
  "no-budget-limit",
  "amount-missing",
  "spend-above-limit",
  "daily-limit",
  "usage-missing",
  "usage-wrong-record",
  "usage-wrong-period",
] as const;
/** A reason a standing release does not fit an action. */
export type MarketingFitCode = (typeof MARKETING_FIT_CODES)[number];

/** The parts of a record the fit reads. */
export type MarketingFitRecord = {
  id: string;
  kind: string;
  client: string;
  owner: string;
  status: "active" | "ended" | "revoked";
  start: string;
  end: string;
  level: 1 | 2;
  states?: Record<string, string> | undefined;
  limits?: {
    budgetCap?: string | undefined;
    perActionCap?: string | undefined;
    perDay?: number | undefined;
  } | undefined;
};

/** What the fit reads of the request. */
export type MarketingFitInput = {
  cls: MarketingActionClass;
  client: string;
  level: 0 | 1 | 2;
  today: string;
  amount?: string | undefined;
  platform?: string | undefined;
  item?: string | undefined;
  record?: MarketingFitRecord | undefined;
  usage?: MarketingStandingUsage | undefined;
};

type Fit = MarketingRefusal<MarketingFitCode> | null;
const no = (c: MarketingFitCode, m: string): Fit => marketingRefuse(c, m);
/** The stated words that name platforms. Every word a standing kind
 * must state is in exactly one of the three word lists. */
export const MARKETING_PLATFORM_WORDS: readonly string[] =
  ["platforms", "channels"];
/** The stated words that name the items a record covers. */
export const MARKETING_ITEM_WORDS: readonly string[] = ["slots",
  "campaigns", "reply classes", "moderation classes", "audience", "sites",
  "listed fixes", "named pages"];
/** The stated words that are matched against nothing: limits, times,
 * rules, wording. */
export const MARKETING_OTHER_WORDS: readonly string[] = ["limits", "owner",
  "end date", "trigger", "hours", "frequency cap", "stop rules", "wording",
  "send times", "named recipients", "budget limits", "bid limits",
  "test reserve", "step size", "envelope", "documents", "recipients",
  "frequency", "named freelancers", "rate", "monthly hour limit",
  "traffic share", "guardrails", "named pulls", "sources", "WIP caps",
  "queue rules", "extra checks", "signed wording", "ladder to day 15",
  "recipient", "schedule", "templates", "sizes", "languages"];
const PLATFORM_WORDS = [...MARKETING_PLATFORM_WORDS];
const MODERATION = "moderation classes";
const MODERATE_CLASS = "moderate-comment-in-listed-classes";
const ITEM_WORDS = [...MARKETING_ITEM_WORDS];

/** The item words that name this action's item. A moderation is
 * matched on the moderation classes alone; every other class on the
 * item words without them. */
function itemWordsOf(cls: MarketingActionClass): string[] {
  return cls.id === MODERATE_CLASS ? [MODERATION]
    : ITEM_WORDS.filter((w) => w !== MODERATION);
}
const HARD = ["public", "paid", "sent-to-people", "live-change"];

function entries(prose: string): string[] {
  return prose.split(/[,;\n]/).map((s) => s.trim().toLowerCase())
    .filter((s) => s !== "");
}

function listed(r: MarketingFitRecord, words: string[]): string[] {
  return words.flatMap((w) => entries(r.states?.[w] ?? ""));
}

/** True when the standing kind must state one of the given words. */
export function marketingKindStates(kind: string | null,
  words: readonly string[]): boolean {
  const k = MARKETING_STANDING_RELEASES.find((s) => s.id === kind);
  const must: readonly string[] = k?.mustState ?? [];
  return Array.isArray(words) && words.some((w) => must.includes(w));
}

/** Each platform word the kind lists must name the platform on its own:
 * a record stating `platforms` and `channels` is matched on both. Any
 * one of the item words may name the item. */
function stated(i: MarketingFitInput, r: MarketingFitRecord): Fit {
  const hard = HARD.includes(i.cls.kind);
  const one = (words: string[], value: string | undefined, what: string,
    code: MarketingFitCode): Fit => {
    const list = listed(r, words);
    const must = marketingKindStates(i.cls.standing, words);
    if (hard && must && list.length === 0) {
      return no("record-states-nothing", `The record names no ${what}.`);
    }
    const hit = value !== undefined && list.includes(value.toLowerCase());
    return list.length > 0 && !hit
      ? no(code, `The record does not name this ${what}.`) : null;
  };
  for (const w of PLATFORM_WORDS) {
    const bad = one([w], i.platform, "platform", "record-wrong-platform");
    if (bad) return bad;
  }
  return one(itemWordsOf(i.cls), i.item, "item", "record-wrong-item");
}

function identity(i: MarketingFitInput, r: MarketingFitRecord): Fit {
  const owner = ownerOfKind(i.cls.standing ?? "");
  if (r.kind !== i.cls.standing) {
    return no("record-wrong-kind", "The record is of another kind.");
  }
  if (r.client !== i.client) {
    return no("record-wrong-client", "The record is another client's.");
  }
  if (r.owner !== owner) {
    return no("record-wrong-owner", "The record has the wrong owner.");
  }
  if (r.status !== "active") {
    return no("record-not-active", `The record is ${r.status}.`);
  }
  if (i.today < r.start || i.today > r.end) {
    return no("record-out-of-dates", "Today is outside the record's dates.");
  }
  return r.level > i.level
    ? no("record-level-too-high", "The record is above the level.") : null;
}

function usageFit(i: MarketingFitInput, r: MarketingFitRecord): Fit {
  const u = i.usage;
  if (!u) return no("usage-missing", "What was spent so far is not given.");
  if (u.record !== r.id || u.client !== r.client) {
    return no("usage-wrong-record", "The usage is of another record.");
  }
  return marketingPeriodHas(u.period, i.today) ? null
    : no("usage-wrong-period", "The usage is of another period.");
}

function limitsFit(i: MarketingFitInput, r: MarketingFitRecord): Fit {
  const lim = r.limits;
  const paid = i.cls.kind === "paid";
  if (paid && lim?.budgetCap === undefined) {
    return no("no-budget-limit", "A paid action needs a budget limit.");
  }
  if (paid && i.amount === undefined) {
    return no("amount-missing", "A paid action states its amount.");
  }
  const bad = i.amount === undefined ? null : amountFit(i, r);
  if (bad) return bad;
  const counted = lim?.budgetCap !== undefined || lim?.perDay !== undefined;
  return paid || counted ? usageFit(i, r) ?? dayFit(i, r) : null;
}

function amountFit(i: MarketingFitInput, r: MarketingFitRecord): Fit {
  const fils = marketingFilsOf(i.amount ?? "0.00");
  const { perActionCap: one, budgetCap: all } = r.limits ?? {};
  if (one !== undefined && fils > marketingFilsOf(one)) {
    return no("spend-above-limit", "The amount is above the limit per action.");
  }
  if (all === undefined) return null;
  const spent = i.usage ? marketingFilsOf(i.usage.amountSpent) : 0;
  return fils + spent > marketingFilsOf(all)
    ? no("spend-above-limit", "The amount would pass the budget limit.")
    : null;
}

function dayFit(i: MarketingFitInput, r: MarketingFitRecord): Fit {
  const cap = r.limits?.perDay;
  if (cap === undefined) return null;
  const today = (i.usage?.actionsPerDay ?? [])
    .filter((d) => d.day === i.today).reduce((n, d) => n + d.count, 0);
  return today + 1 > cap
    ? no("daily-limit", "The daily limit of actions is reached.") : null;
}

const Level = z.union([z.literal(0), z.literal(1), z.literal(2)]);
const FitDoor = z.object({
  cls: z.looseObject({ id: z.string() }),
  client: MarketingClientId,
  level: Level,
  today: IsoDate,
  amount: Money.optional(),
  platform: z.string().optional(),
  item: z.string().optional(),
  record: MarketingStandingRelease.optional(),
  usage: UsageShape.optional(),
});

/** Null when the record fits the action, else why it does not. The
 * whole input is parsed first: anything malformed is `invalid-request`.
 * The class is the data's own, found by the id given. */
export function marketingRecordFits(i: MarketingFitInput): Fit {
  const d = FitDoor.safeParse(i);
  const cls = d.success
    ? MARKETING_ACTION_CLASSES.find((c) => c.id === d.data.cls.id) : undefined;
  if (!d.success || !cls) {
    return no("invalid-request", "The input is not valid.");
  }
  const f: MarketingFitInput = { ...d.data, cls };
  if (!f.record) return no("no-record", "A standing release is needed.");
  return identity(f, f.record) ?? stated(f, f.record) ?? limitsFit(f, f.record);
}

/** What a standing release must be for a waiver of a client approval. */
export type MarketingCoverInput = {
  artifact: MarketingArtifactId;
  client: string;
  level: 0 | 1 | 2;
  /** The client's local date, from the host. */
  today: string;
  records: readonly MarketingFitRecord[];
  /** The standing kinds the document's lifecycle row says waive its
   * client approval (`waivedBy`). Absent: nothing covers it. */
  waivedBy?: readonly string[] | undefined;
};

/** Every reason a standing release does not stand in. */
export const MARKETING_COVER_CODES = [
  "invalid-request",
  "not-unless-standing",
  "no-covering-record",
] as const;
/** A reason a standing release does not stand in. */
export type MarketingCoverCode = (typeof MARKETING_COVER_CODES)[number];

/** The record that covers, or why none does. */
export type MarketingCoverAnswer =
  | { ok: true; record: string }
  | MarketingRefusal<MarketingCoverCode>;

function cellAt(c: MarketingActionClass, level: 0 | 1 | 2): string {
  return level === 0 ? c.level0 : level === 1 ? c.level1 : c.level2;
}

const CoverDoor = z.object({
  artifact: ArtifactIdShape,
  client: MarketingClientId,
  level: Level,
  today: IsoDate,
  records: z.array(z.unknown()),
  waivedBy: z.array(z.string()).optional(),
});

/** True when an active, in-date record waives the client's approval.
 * The whole input is parsed first (`invalid-request`). A record covers
 * only if its kind is in the row's `waivedBy` list (absent list:
 * nothing covers, fail closed), it is a valid standing release of its
 * kind's owner, the client's, active, in date on the client's local
 * `today`, not above the level, and a class of the document's producer
 * holds that kind as standing at the level. */
export function marketingStandingCovers(i: MarketingCoverInput):
  MarketingCoverAnswer {
  const d = CoverDoor.safeParse(i);
  if (!d.success) {
    return marketingRefuse("invalid-request", "The input is not valid.");
  }
  const x = d.data;
  const row = marketingLifecycleRow(x.artifact);
  const producer = marketingCatalogueEntry(x.artifact)?.producer;
  if (row?.clientApproval !== "unless-standing" || !producer) {
    return marketingRefuse("not-unless-standing",
      "This document's client approval is not waived by a standing release.");
  }
  const kinds = MARKETING_ACTION_CLASSES.filter((c) =>
    c.owner === producer && c.standing !== null
    && cellAt(c, x.level) === "standing").map((c) => c.standing);
  const listed = x.waivedBy ?? [];
  const hit = x.records.map((r) => MarketingStandingRelease.safeParse(r))
    .flatMap((r) => (r.success ? [r.data] : [])).find((r) =>
      r.client === x.client && listed.includes(r.kind)
      && r.owner === ownerOfKind(r.kind) && r.status === "active"
      && r.level <= x.level && x.today >= r.start && x.today <= r.end
      && (kinds as (string | null)[]).includes(r.kind));
  return hit ? { ok: true, record: hit.id }
    : marketingRefuse("no-covering-record",
      "No live standing release covers this document at this level.");
}

function ownerOfKind(kind: string): string | undefined {
  return MARKETING_STANDING_RELEASES.find((s) => s.id === kind)?.owner;
}
